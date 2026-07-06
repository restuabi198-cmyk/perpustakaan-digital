<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Category;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        if ($user->isAdmin() || $user->isPetugas()) {
            return $this->adminDashboard();
        }

        return $this->memberDashboard($user);
    }

    private function adminDashboard(): Response
    {
        $stats = [
            'total_books' => Book::sum('total_stock'),
            'total_titles' => Book::count(),
            'total_categories' => Category::count(),
            'total_members' => User::where('role', 'member')->count(),
            'active_loans' => Loan::where('status', 'approved')->count(),
            'pending_loans' => Loan::where('status', 'pending')->count(),
            'overdue_loans' => Loan::where('status', 'overdue')->count(),
        ];

        $recentLoans = Loan::with(['user', 'book'])
            ->latest()
            ->take(5)
            ->get();

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentLoans' => $recentLoans,
        ]);
    }

    private function memberDashboard(User $user): Response
    {
        // Denda final yang sudah dihitung saat pengembalian tapi belum dibayar.
        $unpaidReturnedFine = (float) Loan::where('user_id', $user->id)
            ->where('status', 'returned')
            ->where('fine_paid', false)
            ->where('fine', '>', 0)
            ->sum('fine');

        // Denda berjalan (real-time) untuk pinjaman yang masih aktif tapi sudah lewat jatuh tempo.
        // Belum ada di kolom "fine" karena baru dihitung final saat buku dikembalikan.
        $activeOverdueFine = Loan::where('user_id', $user->id)
            ->whereIn('status', ['approved', 'overdue'])
            ->get()
            ->sum(fn (Loan $loan) => $loan->calculated_fine);

        $stats = [
            'active_loans' => Loan::where('user_id', $user->id)->where('status', 'approved')->count(),
            'pending_loans' => Loan::where('user_id', $user->id)->where('status', 'pending')->count(),
            'total_history' => Loan::where('user_id', $user->id)->where('status', 'returned')->count(),
            'unpaid_fine' => $unpaidReturnedFine + $activeOverdueFine,
        ];

        $currentLoans = Loan::with('book')
            ->where('user_id', $user->id)
            ->whereIn('status', ['pending', 'approved', 'overdue'])
            ->latest()
            ->get();

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'currentLoans' => $currentLoans,
        ]);
    }
}