<?php

use App\Models\Book;
use App\Models\Category;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function adminUser(): User
{
    return User::factory()->create(['role' => 'admin']);
}

function petugasUser(): User
{
    return User::factory()->create(['role' => 'petugas']);
}

function memberUser(): User
{
    return User::factory()->create(['role' => 'member']);
}

function activeBook(array $attrs = []): Book
{
    return Book::factory()->create(array_merge(['is_active' => true, 'stock' => 5], $attrs));
}

// ---------------------------------------------------------------------------
// Public Catalog
// ---------------------------------------------------------------------------

test('guests can browse the public catalog', function () {
    Book::factory()->count(5)->create(['is_active' => true]);

    $this->get(route('katalog.index'))->assertOk();
});

test('guests can view a single book detail page', function () {
    $book = activeBook();

    $this->get(route('katalog.show', $book))->assertOk();
});

// ---------------------------------------------------------------------------
// Admin Book Listing
// ---------------------------------------------------------------------------

test('guests cannot access admin book management', function () {
    $this->get(route('admin.buku.index'))->assertRedirect(route('login'));
});

test('member cannot access admin book management', function () {
    $this->actingAs(memberUser())
        ->get(route('admin.buku.index'))
        ->assertForbidden();
});

test('petugas can view the admin book listing', function () {
    $this->actingAs(petugasUser())
        ->get(route('admin.buku.index'))
        ->assertOk();
});

test('admin can view the admin book listing', function () {
    $this->actingAs(adminUser())
        ->get(route('admin.buku.index'))
        ->assertOk();
});

// ---------------------------------------------------------------------------
// Create / Store
// ---------------------------------------------------------------------------

test('petugas can view the create book form', function () {
    $this->actingAs(petugasUser())
        ->get(route('admin.buku.create'))
        ->assertOk();
});

test('admin can create a new book', function () {
    $admin = adminUser();
    $category = Category::factory()->create();

    $this->actingAs($admin)
        ->post(route('admin.buku.store'), [
            'category_id' => $category->id,
            'title' => 'Laskar Pelangi',
            'author' => 'Andrea Hirata',
            'stock' => 5,
            'total_stock' => 5,
            'language' => 'Indonesia',
            'is_active' => true,
        ])
        ->assertRedirect();

    expect(Book::where('title', 'Laskar Pelangi')->exists())->toBeTrue();
});

test('petugas can create a new book', function () {
    $category = Category::factory()->create();

    $this->actingAs(petugasUser())
        ->post(route('admin.buku.store'), [
            'category_id' => $category->id,
            'title' => 'Bumi Manusia',
            'author' => 'Pramoedya Ananta Toer',
            'stock' => 3,
            'total_stock' => 3,
            'language' => 'Indonesia',
            'is_active' => true,
        ])
        ->assertRedirect();

    expect(Book::where('title', 'Bumi Manusia')->exists())->toBeTrue();
});

test('store validates required fields', function () {
    $this->actingAs(adminUser())
        ->post(route('admin.buku.store'), [])
        ->assertSessionHasErrors(['title', 'author', 'stock', 'language']);
});

test('store rejects negative stock', function () {
    $category = Category::factory()->create();

    $this->actingAs(adminUser())
        ->post(route('admin.buku.store'), [
            'category_id' => $category->id,
            'title' => 'Judul Buku',
            'author' => 'Penulis',
            'stock' => -1,
            'total_stock' => 5,
            'language' => 'Indonesia',
        ])
        ->assertSessionHasErrors('stock');
});

// ---------------------------------------------------------------------------
// Edit / Update
// ---------------------------------------------------------------------------

test('admin can edit a book', function () {
    $book = activeBook(['title' => 'Judul Lama']);
    $category = Category::factory()->create();

    $this->actingAs(adminUser())
        ->put(route('admin.buku.update', $book), [
            'category_id' => $category->id,
            'title' => 'Judul Baru',
            'author' => $book->author,
            'stock' => $book->stock,
            'total_stock' => $book->total_stock,
            'language' => $book->language,
            'is_active' => true,
        ])
        ->assertRedirect();

    expect($book->fresh()->title)->toBe('Judul Baru');
});

test('member cannot edit a book', function () {
    $book = activeBook();
    $category = Category::factory()->create();

    $this->actingAs(memberUser())
        ->put(route('admin.buku.update', $book), [
            'title' => 'Coba Edit',
            'author' => 'Penulis',
            'stock' => 1,
            'total_stock' => 1,
            'language' => 'Indonesia',
        ])
        ->assertForbidden();

    expect($book->fresh()->title)->not->toBe('Coba Edit');
});

// ---------------------------------------------------------------------------
// Delete (admin only)
// ---------------------------------------------------------------------------

test('petugas cannot delete a book', function () {
    $book = activeBook();

    $this->actingAs(petugasUser())
        ->delete(route('admin.buku.destroy', $book))
        ->assertForbidden();

    expect(Book::find($book->id))->not->toBeNull();
});

test('admin can delete a book that has no loans', function () {
    $book = Book::factory()->create(['is_active' => true]);

    $this->actingAs(adminUser())
        ->delete(route('admin.buku.destroy', $book))
        ->assertRedirect();

    expect(Book::find($book->id))->toBeNull();
});

test('admin cannot delete a book that has active loans', function () {
    $book = activeBook();
    Loan::factory()->create(['book_id' => $book->id, 'status' => 'approved']);

    $this->actingAs(adminUser())
        ->delete(route('admin.buku.destroy', $book))
        ->assertSessionHas('error');

    expect(Book::find($book->id))->not->toBeNull();
});

// ---------------------------------------------------------------------------
// Stock & Availability
// ---------------------------------------------------------------------------

test('book with stock > 0 is_available returns true', function () {
    $book = activeBook(['stock' => 3]);

    expect($book->is_available)->toBeTrue();
});

test('book with stock = 0 is_available returns false', function () {
    $book = activeBook(['stock' => 0]);

    expect($book->is_available)->toBeFalse();
});

test('inactive book is not available even with stock', function () {
    $book = Book::factory()->create(['stock' => 5, 'is_active' => false]);

    expect($book->is_available)->toBeFalse();
});

test('available scope only returns books with stock and active', function () {
    Book::factory()->create(['stock' => 5, 'is_active' => true]);
    Book::factory()->create(['stock' => 0, 'is_active' => true]);
    Book::factory()->create(['stock' => 3, 'is_active' => false]);

    $available = Book::available()->get();

    expect($available)->toHaveCount(1);
    expect($available->first()->stock)->toBeGreaterThan(0);
    expect($available->first()->is_active)->toBeTrue();
});

// ---------------------------------------------------------------------------
// Cover Upload
// ---------------------------------------------------------------------------

test('admin can upload a cover image when creating a book', function () {
    $category = Category::factory()->create();
    // Use create() instead of image() because GD extension may not be installed
    $cover = UploadedFile::fake()->create('cover.jpg', 100, 'image/jpeg');

    $this->actingAs(adminUser())
        ->post(route('admin.buku.store'), [
            'category_id' => $category->id,
            'title' => 'Buku Bersampul',
            'author' => 'Penulis',
            'stock' => 2,
            'total_stock' => 2,
            'language' => 'Indonesia',
            'is_active' => true,
            'cover_image' => $cover,
        ])
        ->assertRedirect();

    $book = Book::where('title', 'Buku Bersampul')->first();
    expect($book)->not->toBeNull();
    expect($book->cover_image)->not->toBeNull();
    Storage::disk('public')->assertExists($book->cover_image);
});
