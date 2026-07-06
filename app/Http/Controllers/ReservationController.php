<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ReservationController extends Controller
{
    /**
     * Member: masuk antrean buku.
     */
    public function store(Request $request)
    {
        $request->validate(['book_id' => 'required|integer|exists:books,id']);

        $book = Book::findOrFail($request->book_id);

        if ($book->is_available) {
            return back()->with('error', 'Buku masih tersedia, silakan langsung pinjam.');
        }

        if (! $book->is_active) {
            return back()->with('error', 'Buku ini sedang dinonaktifkan oleh perpustakaan dan tidak dapat diantre.');
        }

        $existing = Reservation::where('user_id', $request->user()->id)
            ->where('book_id', $book->id)
            ->whereIn('status', ['waiting', 'notified'])
            ->exists();

        if ($existing) {
            return back()->with('error', 'Anda sudah masuk dalam antrean buku ini.');
        }

        $position = DB::transaction(function () use ($book, $request) {
            // Lock buku untuk menserialisasi antrean
            Book::lockForUpdate()->find($book->id);

            $reservation = Reservation::create([
                'user_id' => $request->user()->id,
                'book_id' => $book->id,
                'status' => 'waiting',
            ]);

            return Reservation::where('book_id', $book->id)
                ->where('status', 'waiting')
                ->where('id', '<=', $reservation->id)
                ->count();
        });

        return back()->with('success', "Berhasil masuk antrean! Posisi antrean Anda: #{$position}.");
    }

    /**
     * Member: batalkan reservasi.
     */
    public function cancel(Request $request, Reservation $reservation)
    {
        if ($reservation->user_id !== $request->user()->id) {
            abort(403);
        }

        if (! in_array($reservation->status, ['waiting', 'notified'])) {
            return back()->with('error', 'Reservasi ini tidak dapat dibatalkan.');
        }

        $reservation->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);

        return back()->with('success', 'Antrean dibatalkan.');
    }

    /**
     * Admin/Petugas: daftar semua antrean.
     */
    public function adminIndex(Request $request): Response
    {
        $this->authorize('viewAny', \App\Models\Loan::class);

        $reservations = Reservation::with(['user', 'book'])
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->status))
            ->when($request->filled('search'), function ($q) use ($request) {
                $q->whereHas('book', fn ($b) => $b->where('title', 'like', "%{$request->search}%"))
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$request->search}%"));
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/reservasi/index', [
            'reservations' => $reservations,
            'filters' => $request->only(['status', 'search']),
        ]);
    }
}