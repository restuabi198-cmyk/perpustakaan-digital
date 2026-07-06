<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLoanRequest;
use App\Models\Book;
use App\Models\Loan;
use App\Models\Reservation;
use App\Notifications\ReservationAvailableNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class LoanController extends Controller
{
    /**
     * Member: Lihat riwayat peminjaman.
     */
    public function memberHistory(Request $request): Response
    {
        $loans = Loan::with('book')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->paginate(10);

        return Inertia::render('peminjaman/riwayat', [
            'loans' => $loans,
        ]);
    }

    /**
     * Member: Mengajukan peminjaman buku.
     */
    public function store(StoreLoanRequest $request)
    {
        $book = Book::find($request->book_id);

        // Cek limit peminjaman aktif (misal max 3 buku)
        // SESUDAH
        $maxActiveLoans = config('perpustakaan.loan.max_active_loans');

        $activeLoansCount = Loan::where('user_id', $request->user()->id)
            ->whereIn('status', ['pending', 'approved'])
            ->count();

        if ($activeLoansCount >= $maxActiveLoans) {
            return back()->with('error', "Anda telah mencapai batas maksimal peminjaman aktif ({$maxActiveLoans} buku).");
        }

        Loan::create([
            'user_id' => $request->user()->id,
            'book_id' => $book->id,
            'loan_date' => now(),
            'due_date' => now()->addDays(config('perpustakaan.loan.duration_days')),
            'status' => 'pending',
            'notes' => $request->notes,
        ]);

        return redirect()->route('member.loans.history')
            ->with('success', 'Pengajuan peminjaman berhasil dikirim.');
    }

    /**
     * Admin/Petugas: Daftar semua peminjaman.
     */
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Loan::class);

        $query = Loan::with(['user', 'book', 'approver']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->whereHas('user', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('member_id', 'like', "%{$search}%");
            })->orWhereHas('book', function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%");
            });
        }

        $loans = $query->latest()->paginate(15)->withQueryString();

        return Inertia::render('admin/peminjaman/index', [
            'loans' => $loans,
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    /**
     * Admin/Petugas: Setujui peminjaman.
     */
    public function approve(Request $request, Loan $loan)
    {
        $this->authorize('approve', $loan);

        // Cek status awal di luar transaksi untuk early-return murah
        if ($loan->status !== 'pending') {
            return back()->with('error', 'Status peminjaman tidak valid.');
        }

        $result = DB::transaction(function () use ($request, $loan) {
            // Lock baris loan & book agar concurrent approve tidak saling menyalip
            /** @var Loan $lockedLoan */
            $lockedLoan = Loan::lockForUpdate()->find($loan->id);

            if ($lockedLoan->status !== 'pending') {
                return 'loan_not_pending';
            }

            /** @var Book $book */
            $book = Book::lockForUpdate()->find($lockedLoan->book_id);

            if ($book->stock <= 0) {
                return 'stock_empty';
            }

            $book->decrement('stock');

            $lockedLoan->update([
                'status' => 'approved',
                'approved_by' => $request->user()->id,
                'loan_date' => now(),
                'due_date' => now()->addDays(config('perpustakaan.loan.duration_days')),
            ]);

            return 'ok';
        });

        return match ($result) {
            'loan_not_pending' => back()->with('error', 'Status peminjaman tidak valid.'),
            'stock_empty' => back()->with('error', 'Stok buku habis.'),
            default => back()->with('success', 'Peminjaman disetujui.'),
        };
    }

    /**
     * Admin/Petugas: Tolak peminjaman.
     */
    public function reject(Request $request, Loan $loan)
    {
        $this->authorize('approve', $loan);

        if ($loan->status !== 'pending') {
            return back()->with('error', 'Status peminjaman tidak valid.');
        }

        $request->validate([
            'rejection_reason' => 'required|string|max:500',
        ]);

        $loan->update([
            'status' => 'rejected',
            'approved_by' => $request->user()->id,
            'rejection_reason' => $request->rejection_reason,
        ]);

        return back()->with('success', 'Peminjaman ditolak.');
    }

    /**
     * Admin/Petugas: Proses pengembalian buku.
     */
    public function returnBook(Request $request, Loan $loan)
    {
        $this->authorize('returnBook', $loan);

        if (! in_array($loan->status, ['approved', 'overdue'])) {
            return back()->with('error', 'Status peminjaman tidak valid.');
        }

        $fine = DB::transaction(function () use ($loan) {
            /** @var Loan $lockedLoan */
            $lockedLoan = Loan::lockForUpdate()->find($loan->id);

            if (! in_array($lockedLoan->status, ['approved', 'overdue'])) {
                return null; // sudah diproses proses lain
            }

            $calculatedFine = $lockedLoan->calculated_fine;

            $lockedLoan->update([
                'status' => 'returned',
                'returned_at' => now(),
                'fine' => $calculatedFine,
            ]);

            Book::lockForUpdate()->find($lockedLoan->book_id)->increment('stock');

            return $calculatedFine;
        });

        if ($fine === null) {
            return back()->with('error', 'Status peminjaman tidak valid.');
        }

        $nextReservation = Reservation::where('book_id', $loan->book_id)
            ->where('status', 'waiting')
            ->oldest()
            ->first();

        if ($nextReservation) {
            $nextReservation->update(['status' => 'notified', 'notified_at' => now()]);
            $nextReservation->user->notify(new ReservationAvailableNotification($loan->book));
        }

        return back()->with('success', 'Buku berhasil dikembalikan. Denda: Rp '.number_format($fine, 0, ',', '.'));
    }

    /**
     * Admin/Petugas: Tandai denda sudah dibayar.
     */
    public function payFine(Request $request, Loan $loan)
    {
        $this->authorize('approve', $loan); // gunakan policy yang sama dengan approve

        if ($loan->fine <= 0 || $loan->fine_paid) {
            return back()->with('error', 'Tidak ada denda yang perlu dibayar.');
        }

        $loan->update([
            'fine_paid' => true,
            'fine_paid_at' => now(),
        ]);

        return back()->with('success', 'Denda telah ditandai lunas.');
    }

    /**
     * Admin/Petugas: Daftar denda yang belum dibayar (Modul Manajemen Denda).
     */
    public function fines(Request $request): Response
    {
        $this->authorize('viewAny', Loan::class);

        $loans = Loan::with(['user', 'book'])
            ->unpaidFine()
            ->latest()
            ->paginate(15);

        return Inertia::render('admin/denda/index', [
            'loans' => $loans,
        ]);
    }
}