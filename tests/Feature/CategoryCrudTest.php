<?php

use App\Models\Category;
use App\Models\User;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\assertDatabaseMissing;

beforeEach(function () {
    $this->admin = User::factory()->create(['role' => 'admin']);
    $this->member = User::factory()->create(['role' => 'member']);
});

// ── INDEX ──────────────────────────────────────────────────────────────────

it('admin can view kategori index page', function () {
    actingAs($this->admin)
        ->get('/admin/kategori')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/kategori/index'));
});

it('member cannot view kategori index page', function () {
    actingAs($this->member)
        ->get('/admin/kategori')
        ->assertForbidden();
});

// ── STORE ──────────────────────────────────────────────────────────────────

it('admin can create a new category', function () {
    actingAs($this->admin)
        ->post('/admin/kategori', [
            'name' => 'Fiksi Ilmiah',
            'description' => 'Buku-buku fiksi ilmiah',
        ])
        ->assertRedirect('/admin/kategori');

    assertDatabaseHas('categories', [
        'name' => 'Fiksi Ilmiah',
        'slug' => 'fiksi-ilmiah',
    ]);
});

it('store requires a name', function () {
    actingAs($this->admin)
        ->post('/admin/kategori', ['name' => ''])
        ->assertSessionHasErrors('name');
});

it('member cannot create a category', function () {
    actingAs($this->member)
        ->post('/admin/kategori', ['name' => 'Test'])
        ->assertForbidden();
});

// ── UPDATE ─────────────────────────────────────────────────────────────────

it('admin can update a category', function () {
    $category = Category::factory()->create(['name' => 'Lama', 'is_active' => true]);

    actingAs($this->admin)
        ->put("/admin/kategori/{$category->id}", [
            'name' => 'Baru',
            'description' => 'Deskripsi baru',
            'is_active' => false,
        ])
        ->assertRedirect('/admin/kategori');

    assertDatabaseHas('categories', [
        'id' => $category->id,
        'name' => 'Baru',
        'slug' => 'baru',
        'is_active' => false,
    ]);
});

it('member cannot update a category', function () {
    $category = Category::factory()->create();

    actingAs($this->member)
        ->put("/admin/kategori/{$category->id}", ['name' => 'Hacked'])
        ->assertForbidden();
});

// ── DESTROY ────────────────────────────────────────────────────────────────

it('admin can delete a category with no books', function () {
    $category = Category::factory()->create();

    actingAs($this->admin)
        ->delete("/admin/kategori/{$category->id}")
        ->assertRedirect('/admin/kategori');

    assertDatabaseMissing('categories', ['id' => $category->id]);
});

it('admin cannot delete a category that has books', function () {
    $category = Category::factory()->hasBooks(1)->create();

    actingAs($this->admin)
        ->delete("/admin/kategori/{$category->id}")
        ->assertRedirect()
        ->assertSessionHas('error');
});

it('member cannot delete a category', function () {
    $category = Category::factory()->create();

    actingAs($this->member)
        ->delete("/admin/kategori/{$category->id}")
        ->assertForbidden();
});
