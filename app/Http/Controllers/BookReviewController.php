<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\BookReview;
use Illuminate\Http\Request;

class BookReviewController extends Controller
{
    public function store(Request $request, Book $book)
    {
        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'review' => 'nullable|string|max:1000',
        ]);

        $user = $request->user();

        if (! $user->isMember()) {
            return back()->with('error', 'Hanya anggota yang dapat memberi ulasan.');
        }

        $hasBorrowed = $user->loans()
            ->where('book_id', $book->id)
            ->where('status', 'returned')
            ->exists();

        if (! $hasBorrowed) {
            return back()->with('error', 'Anda hanya dapat memberi ulasan untuk buku yang pernah Anda pinjam dan kembalikan.');
        }

        BookReview::updateOrCreate(
            ['user_id' => $user->id, 'book_id' => $book->id],
            ['rating' => $request->rating, 'review' => $request->review]
        );

        return back()->with('success', 'Ulasan berhasil disimpan.');
    }

    public function destroy(Request $request, BookReview $review)
    {
        if ($review->user_id !== $request->user()->id) {
            abort(403);
        }

        $review->delete();

        return back()->with('success', 'Ulasan berhasil dihapus.');
    }
}
