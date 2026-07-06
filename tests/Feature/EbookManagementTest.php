<?php

use App\Models\Ebook;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('local');
    Storage::fake('public');
});

test('guests cannot access admin ebook pages', function () {
    $this->get(route('admin.ebook.index'))->assertRedirect(route('login'));
});

test('member cannot access admin ebook management', function () {
    $member = User::factory()->create(['role' => 'member']);

    $this->actingAs($member)
        ->get(route('admin.ebook.index'))
        ->assertForbidden();
});

test('admin can view the ebook management listing', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    Ebook::factory()->count(3)->create();

    $this->actingAs($admin)
        ->get(route('admin.ebook.index'))
        ->assertOk();
});

test('petugas can view the create ebook form', function () {
    $petugas = User::factory()->create(['role' => 'petugas']);

    $this->actingAs($petugas)
        ->get(route('admin.ebook.create'))
        ->assertOk();
});

test('admin can upload a new ebook with a pdf file', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $file = UploadedFile::fake()->create('buku-panduan.pdf', 2048, 'application/pdf');

    $response = $this->actingAs($admin)->post(route('admin.ebook.store'), [
        'title' => 'Panduan Laravel',
        'author' => 'Taylor Otwell',
        'ebook_file' => $file,
        'is_active' => true,
    ]);

    $response->assertRedirect(route('admin.ebook.index'));

    $ebook = Ebook::first();
    expect($ebook)->not->toBeNull();
    expect($ebook->title)->toBe('Panduan Laravel');
    expect($ebook->file_size)->toBe($file->getSize());

    Storage::disk('local')->assertExists($ebook->file_path);
});

test('ebook upload rejects files that are not pdf or epub', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $file = UploadedFile::fake()->create('malware.exe', 100, 'application/octet-stream');

    $this->actingAs($admin)
        ->post(route('admin.ebook.store'), [
            'title' => 'Judul',
            'author' => 'Penulis',
            'ebook_file' => $file,
        ])
        ->assertSessionHasErrors('ebook_file');

    expect(Ebook::count())->toBe(0);
});

test('ebook upload rejects files larger than the configured max size', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    // 51201 KB > batas 51200 KB (50MB)
    $file = UploadedFile::fake()->create('file-besar.pdf', 51201, 'application/pdf');

    $this->actingAs($admin)
        ->post(route('admin.ebook.store'), [
            'title' => 'Judul',
            'author' => 'Penulis',
            'ebook_file' => $file,
        ])
        ->assertSessionHasErrors('ebook_file');
});

test('store requires title, author and file', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->post(route('admin.ebook.store'), [])
        ->assertSessionHasErrors(['title', 'author', 'ebook_file']);
});

test('admin can update ebook metadata without replacing the file', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $ebook = Ebook::factory()->create(['title' => 'Judul Lama']);

    $this->actingAs($admin)
        ->put(route('admin.ebook.update', $ebook), [
            'title' => 'Judul Baru',
            'author' => $ebook->author,
            'is_active' => false,
        ])
        ->assertRedirect(route('admin.ebook.index'));

    expect($ebook->fresh()->title)->toBe('Judul Baru');
    expect($ebook->fresh()->is_active)->toBeFalse();
});

test('admin can replace the ebook file on update', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $oldFile = UploadedFile::fake()->create('lama.pdf', 500, 'application/pdf')
        ->store('ebooks/files', 'local');
    $ebook = Ebook::factory()->create(['file_path' => $oldFile]);

    $newFile = UploadedFile::fake()->create('baru.epub', 700, 'application/epub+zip');

    $this->actingAs($admin)->put(route('admin.ebook.update', $ebook), [
        'title' => $ebook->title,
        'author' => $ebook->author,
        'ebook_file' => $newFile,
    ]);

    $ebook->refresh();
    Storage::disk('local')->assertMissing($oldFile);
    Storage::disk('local')->assertExists($ebook->file_path);
});

test('only admin can delete an ebook, petugas cannot', function () {
    $petugas = User::factory()->create(['role' => 'petugas']);
    $ebook = Ebook::factory()->create();

    $this->actingAs($petugas)
        ->delete(route('admin.ebook.destroy', $ebook))
        ->assertForbidden();

    expect(Ebook::find($ebook->id))->not->toBeNull();
});

test('admin can delete an ebook and its file is removed from storage', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $path = UploadedFile::fake()->create('hapus.pdf', 300, 'application/pdf')
        ->store('ebooks/files', 'local');
    $ebook = Ebook::factory()->create(['file_path' => $path]);

    $this->actingAs($admin)
        ->delete(route('admin.ebook.destroy', $ebook))
        ->assertRedirect(route('admin.ebook.index'));

    expect(Ebook::find($ebook->id))->toBeNull();
    Storage::disk('local')->assertMissing($path);
});

test('member ebook download route is unaffected by admin changes', function () {
    $member = User::factory()->create(['role' => 'member']);
    $path = UploadedFile::fake()->create('unduh.pdf', 300, 'application/pdf')
        ->store('ebooks/files', 'local');
    $ebook = Ebook::factory()->create(['file_path' => $path, 'is_active' => true]);

    $this->actingAs($member)
        ->get(route('member.ebooks.download', $ebook))
        ->assertOk();
});
