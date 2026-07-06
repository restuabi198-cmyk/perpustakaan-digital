<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBookRequest;
use App\Http\Requests\UpdateBookRequest;
use App\Models\Book;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class BookController extends Controller
{
    /**
     * Display a listing of the resource for public/member.
     */
    public function index(Request $request): Response
    {
        $query = Book::with('category')->available();

        if ($request->filled('search')) {
            $query->search($request->search);
        }

        if ($request->filled('category')) {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('slug', $request->category);
            });
        }

        if ($request->filled('year')) {
            $query->where('year', $request->year);
        }

        $books = $query->latest()->paginate(12)->withQueryString();
        $categories = Category::where('is_active', true)->get();

        return Inertia::render('katalog/index', [
            'books' => $books,
            'categories' => $categories,
            'filters' => $request->only(['search', 'category', 'year']),
        ]);
    }

    /**
     * Show the form for creating a new resource (Admin/Petugas).
     */
    public function create(): Response
    {
        $this->authorize('create', Book::class);

        return Inertia::render('admin/buku/create', [
            'categories' => Category::where('is_active', true)->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage (Admin/Petugas).
     */
    public function store(StoreBookRequest $request)
    {
        $data = $request->validated();
        $data['total_stock'] = $data['stock'];

        if ($request->hasFile('cover_image')) {
            $data['cover_image'] = $request->file('cover_image')->store('books/covers', 'public');
        }

        Book::create($data);

        return redirect()->route('admin.buku.index')->with('success', 'Buku berhasil ditambahkan.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, Book $book): Response
    {
        $book->load('category');
        $book->append('is_available');

        $reviews = $book->reviews()->with('user:id,name')->latest()->get();
        $userReview = null;
        $userReservation = null;
        $queuePosition = null;

        if ($user = $request->user()) {
            $userReview = $reviews->firstWhere('user_id', $user->id);
            $userReservation = $book->reservations()
                ->where('user_id', $user->id)
                ->whereIn('status', ['waiting', 'notified'])
                ->first();
                
            if ($userReservation && $userReservation->status === 'waiting') {
                $queuePosition = $book->reservations()
                    ->where('status', 'waiting')
                    ->where('created_at', '<=', $userReservation->created_at)
                    ->count();
            }
        }

        return Inertia::render('katalog/show', [
            'book' => $book,
            'relatedBooks' => Book::where('category_id', $book->category_id)
                ->where('id', '!=', $book->id)
                ->available()
                ->take(4)
                ->get(),
            'reviews' => $reviews,
            'userReview' => $userReview,
            'avgRating' => $book->avg_rating,
            'userReservation' => $userReservation,
            'queuePosition' => $queuePosition,
            // Hanya member yang boleh meminjam/antre (lihat routes/web.php: role:member).
            // Dikirim sebagai hasil authorization check, bukan role mentah,
            // supaya frontend tidak perlu menduplikasi aturan bisnis.
            'canBorrow' => (bool) $request->user()?->isMember(),
        ]);
    }

    /**
     * Show the form for editing the specified resource (Admin/Petugas).
     */
    public function edit(Book $book): Response
    {
        $this->authorize('update', $book);

        return Inertia::render('admin/buku/edit', [
            'book' => $book,
            'categories' => Category::where('is_active', true)->get(),
        ]);
    }

    /**
     * Update the specified resource in storage (Admin/Petugas).
     */
    public function update(UpdateBookRequest $request, Book $book)
    {
        $data = $request->validated();

        if ($request->hasFile('cover_image')) {
            if ($book->cover_image) {
                Storage::disk('public')->delete($book->cover_image);
            }
            $data['cover_image'] = $request->file('cover_image')->store('books/covers', 'public');
        }

        // Adjust total stock if stock changes
        $stockDiff = $data['stock'] - $book->stock;
        if ($stockDiff !== 0) {
            $data['total_stock'] = $book->total_stock + $stockDiff;
        }

        $book->update($data);

        return redirect()->route('admin.buku.index')->with('success', 'Buku berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage (Admin).
     */
    public function destroy(Book $book)
    {
        $this->authorize('delete', $book);

        if ($book->loans()->exists()) {
            return back()->with('error', 'Buku tidak dapat dihapus karena memiliki riwayat peminjaman.');
        }

        if ($book->cover_image) {
            Storage::disk('public')->delete($book->cover_image);
        }

        $book->delete();

        return redirect()->route('admin.buku.index')->with('success', 'Buku berhasil dihapus.');
    }

    /**
     * Admin/Petugas table listing.
     */
    public function adminIndex(Request $request): Response
    {
        $this->authorize('viewAny', Book::class);

        $query = Book::with('category');

        if ($request->filled('search')) {
            $query->search($request->search);
        }

        $books = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('admin/buku/index', [
            'books' => $books,
            'filters' => $request->only(['search']),
        ]);
    }
}
