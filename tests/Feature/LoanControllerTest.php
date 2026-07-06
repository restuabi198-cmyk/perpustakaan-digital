<?php

use App\Models\Book;
use App\Models\Category;
use App\Models\Loan;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->admin = User::factory()->create(['role' => 'admin']);
    $this->petugas = User::factory()->create(['role' => 'petugas']);
    $this->member = User::factory()->create(['role' => 'member']);
    
    $this->category = Category::factory()->create();
    $this->book = Book::factory()->create([
        'category_id' => $this->category->id,
        'stock' => 5
    ]);
});

it('allows member to borrow an available book', function () {
    $this->actingAs($this->member)
        ->post(route('member.loans.store'), ['book_id' => $this->book->id])
        ->assertRedirect()
        ->assertSessionHas('success');

    $this->assertDatabaseHas('loans', [
        'user_id' => $this->member->id,
        'book_id' => $this->book->id,
        'status' => 'pending'
    ]);
});

it('prevents borrowing a book when out of stock', function () {
    $this->book->update(['stock' => 0]);

    $this->actingAs($this->member)
        ->post(route('member.loans.store'), ['book_id' => $this->book->id])
        ->assertRedirect()
        ->assertSessionHasErrors(['book_id']);
});

it('allows petugas to approve a pending loan with database transaction lock', function () {
    $loan = Loan::factory()->create([
        'user_id' => $this->member->id,
        'book_id' => $this->book->id,
        'status' => 'pending'
    ]);

    $initialStock = $this->book->stock;

    $this->actingAs($this->petugas)
        ->post(route('admin.peminjaman.approve', $loan))
        ->assertRedirect()
        ->assertSessionHas('success');

    $this->assertDatabaseHas('loans', [
        'id' => $loan->id,
        'status' => 'approved'
    ]);
    
    $this->assertDatabaseHas('books', [
        'id' => $this->book->id,
        'stock' => $initialStock - 1
    ]);
});

it('calculates fines correctly on return and triggers next reservation notification', function () {
    // Member borrows book, it's late by 2 days
    $loan = Loan::factory()->create([
        'user_id' => $this->member->id,
        'book_id' => $this->book->id,
        'status' => 'approved',
        'due_date' => Carbon::now()->subDays(2), // 2 days late
    ]);

    // Another member waits in queue
    $waitingMember = User::factory()->create(['role' => 'member']);
    $this->book->reservations()->create([
        'user_id' => $waitingMember->id,
        'status' => 'waiting'
    ]);

    $this->actingAs($this->petugas)
        ->post(route('admin.peminjaman.return', $loan))
        ->assertRedirect()
        ->assertSessionHas('success');

    $this->assertDatabaseHas('loans', [
        'id' => $loan->id,
        'status' => 'returned',
        'fine' => 2 * config('perpustakaan.loan.fine_per_day', 1000)
    ]);

    // Check reservation notified
    $this->assertDatabaseHas('reservations', [
        'user_id' => $waitingMember->id,
        'book_id' => $this->book->id,
        'status' => 'notified'
    ]);
});