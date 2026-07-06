<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEbookRequest;
use App\Http\Requests\UpdateEbookRequest;
use App\Models\Book;
use App\Models\Ebook;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EbookController extends Controller
{
    /**
     * Member: Daftar e-book yang tersedia untuk diunduh.
     */
    public function index(Request $request): Response
    {
        $query = Ebook::with('book')->where('is_active', true);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('author', 'like', "%{$search}%");
            });
        }

        $ebooks = $query->latest()->paginate(12)->withQueryString();

        return Inertia::render('member/ebook/index', [
            'ebooks' => $ebooks,
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Member: Unduh file e-book.
     *
     * File disimpan di disk "local" (storage/app/private) agar tidak bisa
     * diakses langsung lewat URL publik seperti cover buku. Lihat:
     * https://laravel.com/docs/13.x/filesystem#downloading-files
     */
    public function download(Ebook $ebook): StreamedResponse
    {
        abort_unless($ebook->is_active, 404);

        if (! Storage::disk('local')->exists($ebook->file_path)) {
            abort(404, 'File e-book tidak ditemukan.');
        }

        $extension = pathinfo($ebook->file_path, PATHINFO_EXTENSION);
        $downloadName = $ebook->title.($extension ? ".{$extension}" : '');

        return Storage::disk('local')->download($ebook->file_path, $downloadName);
    }

    /**
     * Admin/Petugas: Tabel manajemen e-book.
     */
    public function adminIndex(Request $request): Response
    {
        $this->authorize('viewAny', Ebook::class);

        $query = Ebook::with('book');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('author', 'like', "%{$search}%");
            });
        }

        $ebooks = $query->latest()->paginate(10)->withQueryString();

        return Inertia::render('admin/ebook/index', [
            'ebooks' => $ebooks,
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Admin/Petugas: Form tambah e-book baru.
     */
    public function create(): Response
    {
        $this->authorize('create', Ebook::class);

        return Inertia::render('admin/ebook/create', [
            'books' => Book::orderBy('title')->get(['id', 'title', 'author']),
        ]);
    }

    /**
     * Admin/Petugas: Simpan e-book baru.
     *
     * File e-book (PDF/EPUB) disimpan di disk "local" (privat, storage/app/private)
     * agar hanya bisa diunduh lewat route terautentikasi, bukan URL publik langsung.
     * Cover disimpan di disk "public" agar bisa ditampilkan sebagai gambar.
     */
    public function store(StoreEbookRequest $request)
    {
        $data = $request->validated();

        $file = $request->file('ebook_file');
        $data['file_path'] = $file->store('ebooks/files', 'local');
        $data['file_size'] = $file->getSize();
        unset($data['ebook_file']);

        if ($request->hasFile('cover_image')) {
            $data['cover_image'] = $request->file('cover_image')->store('ebooks/covers', 'public');
        }

        Ebook::create($data);

        return redirect()->route('admin.ebook.index')->with('success', 'E-book berhasil ditambahkan.');
    }

    /**
     * Admin/Petugas: Form edit e-book.
     */
    public function edit(Ebook $ebook): Response
    {
        $this->authorize('update', $ebook);

        return Inertia::render('admin/ebook/edit', [
            'ebook' => $ebook,
            'books' => Book::orderBy('title')->get(['id', 'title', 'author']),
        ]);
    }

    /**
     * Admin/Petugas: Perbarui e-book.
     */
    public function update(UpdateEbookRequest $request, Ebook $ebook)
    {
        $data = $request->validated();
        unset($data['ebook_file']);

        if ($request->hasFile('ebook_file')) {
            if ($ebook->file_path) {
                Storage::disk('local')->delete($ebook->file_path);
            }

            $file = $request->file('ebook_file');
            $data['file_path'] = $file->store('ebooks/files', 'local');
            $data['file_size'] = $file->getSize();
        }

        if ($request->hasFile('cover_image')) {
            if ($ebook->cover_image) {
                Storage::disk('public')->delete($ebook->cover_image);
            }
            $data['cover_image'] = $request->file('cover_image')->store('ebooks/covers', 'public');
        }

        $ebook->update($data);

        return redirect()->route('admin.ebook.index')->with('success', 'E-book berhasil diperbarui.');
    }

    /**
     * Admin: Hapus e-book beserta file terkait.
     */
    public function destroy(Ebook $ebook)
    {
        $this->authorize('delete', $ebook);

        if ($ebook->file_path) {
            Storage::disk('local')->delete($ebook->file_path);
        }

        if ($ebook->cover_image) {
            Storage::disk('public')->delete($ebook->cover_image);
        }

        $ebook->delete();

        return redirect()->route('admin.ebook.index')->with('success', 'E-book berhasil dihapus.');
    }
}