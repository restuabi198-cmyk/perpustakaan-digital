<?php

use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\BookReviewController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EbookController;
use App\Http\Controllers\LoanController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\ReservationController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    $recentBooks = \App\Models\Book::with('category')
        ->latest()
        ->take(5)
        ->get();

    $stats = [
        'total_books' => \App\Models\Book::count(),
        'total_members' => \App\Models\User::where('role', 'member')->count(),
        'total_loans' => \App\Models\Loan::count(),
        'total_categories' => \App\Models\Category::count(),
    ];

    return \Inertia\Inertia::render('welcome', [
        'recentBooks' => $recentBooks,
        'stats' => $stats,
    ]);
})->name('home');

// Public Catalog
Route::get('/katalog', [BookController::class, 'index'])->name('katalog.index');
Route::get('/katalog/{book}', [BookController::class, 'show'])->name('katalog.show');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Member Routes
    Route::middleware('role:member')->group(function () {
        Route::get('/riwayat-pinjam', [LoanController::class, 'memberHistory'])->name('member.loans.history');
        Route::post('/pinjam', [LoanController::class, 'store'])->name('member.loans.store');
        
        Route::get('/ebook', [EbookController::class, 'index'])->name('member.ebooks.index');
        Route::get('/ebook/{ebook}/download', [EbookController::class, 'download'])->name('member.ebooks.download');

        // Reservations
        Route::post('/reservasi', [ReservationController::class, 'store'])->name('member.reservations.store');
        Route::delete('/reservasi/{reservation}', [ReservationController::class, 'cancel'])->name('member.reservations.cancel');

        // Reviews
        Route::post('/katalog/{book}/ulasan', [BookReviewController::class, 'store'])->name('member.reviews.store');
        Route::delete('/ulasan/{review}', [BookReviewController::class, 'destroy'])->name('member.reviews.destroy');
    });

    // Notifications (All Auth Users)
    Route::get('/notifikasi', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifikasi/{id}/read', [NotificationController::class, 'markRead'])->name('notifications.read');
    Route::post('/notifikasi/read-all', [NotificationController::class, 'markAllRead'])->name('notifications.readAll');

    // Admin & Petugas Routes
    Route::middleware('role:admin,petugas')->prefix('admin')->name('admin.')->group(function () {
        // Loans Management
        Route::get('/peminjaman', [LoanController::class, 'index'])->name('peminjaman.index');
        Route::post('/peminjaman/{loan}/approve', [LoanController::class, 'approve'])->name('peminjaman.approve');
        Route::post('/peminjaman/{loan}/reject', [LoanController::class, 'reject'])->name('peminjaman.reject');
        Route::post('/peminjaman/{loan}/return', [LoanController::class, 'returnBook'])->name('peminjaman.return');

        // Book Management (Create, Edit, Update handled here, index uses separate admin table)
        Route::get('/buku', [BookController::class, 'adminIndex'])->name('buku.index');
        Route::get('/buku/create', [BookController::class, 'create'])->name('buku.create');
        Route::post('/buku', [BookController::class, 'store'])->name('buku.store');
        Route::get('/buku/{book}/edit', [BookController::class, 'edit'])->name('buku.edit');
        Route::put('/buku/{book}', [BookController::class, 'update'])->name('buku.update');

        // Ebook Management (Create, Edit, Update; delete is admin-only below)
        Route::get('/ebook', [EbookController::class, 'adminIndex'])->name('ebook.index');
        Route::get('/ebook/create', [EbookController::class, 'create'])->name('ebook.create');
        Route::post('/ebook', [EbookController::class, 'store'])->name('ebook.store');
        Route::get('/ebook/{ebook}/edit', [EbookController::class, 'edit'])->name('ebook.edit');
        Route::put('/ebook/{ebook}', [EbookController::class, 'update'])->name('ebook.update');

        // Fine Management
        Route::get('/denda', [LoanController::class, 'fines'])->name('denda.index');
        Route::post('/denda/{loan}/bayar', [LoanController::class, 'payFine'])->name('denda.pay');
        
        // Reports
        Route::get('/laporan', [ReportController::class, 'index'])->name('laporan.index');
        Route::get('/laporan/export/excel', [ReportController::class, 'exportExcel'])->name('laporan.export.excel');
        Route::get('/laporan/export/print', [ReportController::class, 'printView'])->name('laporan.export.print');

        // Reservations (Admin/Petugas view)
        Route::get('/reservasi', [ReservationController::class, 'adminIndex'])->name('reservasi.index');
    });

    // Admin Only Routes
    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::delete('/buku/{book}', [BookController::class, 'destroy'])->name('buku.destroy');

        // Ebook Management (delete)
        Route::delete('/ebook/{ebook}', [EbookController::class, 'destroy'])->name('ebook.destroy');

        // Category Management
        Route::resource('kategori', CategoryController::class)
            ->except(['create', 'show', 'edit']);

        // User Management
        Route::resource('pengguna', UserController::class)->except(['create', 'show', 'edit']);
    });

});

require __DIR__.'/settings.php';