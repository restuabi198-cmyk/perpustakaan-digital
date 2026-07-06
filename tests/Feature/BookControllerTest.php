<?php

use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->admin = User::factory()->create(['role' => 'admin']);
    $this->member = User::factory()->create(['role' => 'member']);
    $this->category = Category::factory()->create();
    
    $this->books = Book::factory()->count(10)->create([
        'category_id' => $this->category->id,
        'stock' => 5
    ]);
});

it('renders catalog page for guests with available books', function () {
    $this->get(route('katalog.index'))
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->component('katalog/index')
            ->has('books.data', 10)
        );
});

it('shows book detail page with reviews and reservation status for members', function () {
    $book = $this->books->first();

    // Add a review
    $book->reviews()->create([
        'user_id' => $this->admin->id, // Admin reviewed it
        'rating' => 4,
        'review' => 'Good book!'
    ]);

    $this->actingAs($this->member)
        ->get(route('katalog.show', $book))
        ->assertStatus(200)
        ->assertInertia(fn (Assert $page) => $page
            ->component('katalog/show')
            ->has('book')
            ->has('reviews', 1)
            ->where('avgRating', 4)
            ->has('userReservation')
            ->has('queuePosition')
        );
});

it('allows member to join queue if book is out of stock', function () {
    $book = $this->books->first();
    $book->update(['stock' => 0]);

    $this->actingAs($this->member)
        ->post(route('member.reservations.store'), ['book_id' => $book->id])
        ->assertRedirect()
        ->assertSessionHas('success');

    $this->assertDatabaseHas('reservations', [
        'user_id' => $this->member->id,
        'book_id' => $book->id,
        'status' => 'waiting'
    ]);
});
