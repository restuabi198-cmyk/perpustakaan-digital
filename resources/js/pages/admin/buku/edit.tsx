import { Head, Link, useForm } from '@inertiajs/react';
import { index as adminBukuIndex, update as adminBukuUpdate } from '@/routes/admin/buku';
import { ArrowLeft, Upload, BookOpen } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';

interface Category {
    id: number;
    name: string;
}

interface Book {
    id: number;
    title: string;
    author: string;
    isbn: string;
    publisher: string;
    year: string;
    category_id: number;
    stock: number;
    total_stock: number;
    pages: number | null;
    language: string;
    location: string | null;
    description: string;
    cover_image: string | null;
    is_active: boolean;
}

export default function BukuEdit({ book, categories }: { book: Book; categories: Category[] }) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        title: book.title,
        author: book.author,
        isbn: book.isbn || '',
        publisher: book.publisher || '',
        year: book.year || '',
        category_id: String(book.category_id),
        stock: String(book.stock),
        pages: book.pages ? String(book.pages) : '',
        language: book.language || 'Indonesia',
        location: book.location || '',
        description: book.description || '',
        cover_image: null as File | null,
        is_active: book.is_active,
    });

    const [previewUrl, setPreviewUrl] = useState<string | null>(
        book.cover_image ? `/storage/${book.cover_image}` : null
    );
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(adminBukuUpdate.url({ book: book.id }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setData('cover_image', file);
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => setPreviewUrl(ev.target?.result as string);
            reader.readAsDataURL(file);
        } else {
            setPreviewUrl(book.cover_image ? `/storage/${book.cover_image}` : null);
        }
    };

    const inputClass = (field: string) =>
        `flex h-10 w-full rounded-md border px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus:outline-none focus:ring-1 ${
            (errors as any)[field]
                ? 'border-destructive focus:ring-destructive bg-destructive/5'
                : 'border-input bg-background focus:border-primary focus:ring-primary'
        }`;

    return (
        <>
            <Head title={`Edit: ${book.title}`} />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                    <Link
                        href={adminBukuIndex()}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-input bg-background shadow-sm hover:bg-accent"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Edit Buku</h1>
                        <p className="text-sm text-muted-foreground line-clamp-1">{book.title}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} encType="multipart/form-data">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Cover Image */}
                        <div className="lg:col-span-1">
                            <div className="rounded-xl border bg-card shadow-sm p-6">
                                <h2 className="font-semibold mb-4">Sampul Buku</h2>
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="relative cursor-pointer group rounded-lg border-2 border-dashed border-input hover:border-primary transition-colors overflow-hidden aspect-[2/3] flex items-center justify-center bg-muted/30"
                                >
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground group-hover:text-primary transition-colors p-4 text-center">
                                            <BookOpen className="h-10 w-10" />
                                            <span className="text-sm font-medium">Klik untuk ganti</span>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Upload className="h-8 w-8 text-white" />
                                    </div>
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                                <p className="mt-2 text-xs text-center text-muted-foreground">
                                    Biarkan kosong untuk tidak mengubah sampul
                                </p>
                            </div>

                            {/* Stok Info */}
                            <div className="rounded-xl border bg-card shadow-sm p-6 mt-4">
                                <h2 className="font-semibold mb-3">Info Stok</h2>
                                <div className="space-y-1 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Stok saat ini</span>
                                        <span className="font-medium">{book.stock}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Total stok</span>
                                        <span className="font-medium">{book.total_stock}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Sedang dipinjam</span>
                                        <span className="font-medium text-amber-600">{book.total_stock - book.stock}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Status */}
                            <div className="rounded-xl border bg-card shadow-sm p-6 mt-4">
                                <h2 className="font-semibold mb-4">Status</h2>
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <div
                                        onClick={() => setData('is_active', !data.is_active)}
                                        className={`relative w-11 h-6 rounded-full transition-colors ${data.is_active ? 'bg-primary' : 'bg-input'}`}
                                    >
                                        <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${data.is_active ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </div>
                                    <span className="text-sm font-medium">{data.is_active ? 'Aktif' : 'Tidak Aktif'}</span>
                                </label>
                            </div>
                        </div>

                        {/* Book Details */}
                        <div className="lg:col-span-2 rounded-xl border bg-card shadow-sm p-6">
                            <h2 className="font-semibold mb-4">Informasi Buku</h2>
                            <div className="grid gap-4">
                                <div>
                                    <label className="text-sm font-medium mb-1.5 block">
                                        Judul Buku <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className={inputClass('title')}
                                        value={data.title}
                                        onChange={e => setData('title', e.target.value)}
                                    />
                                    {errors.title && <p className="mt-1 text-xs text-destructive">{errors.title}</p>}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium mb-1.5 block">
                                            Penulis <span className="text-destructive">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className={inputClass('author')}
                                            value={data.author}
                                            onChange={e => setData('author', e.target.value)}
                                        />
                                        {errors.author && <p className="mt-1 text-xs text-destructive">{errors.author}</p>}
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium mb-1.5 block">Penerbit</label>
                                        <input
                                            type="text"
                                            className={inputClass('publisher')}
                                            value={data.publisher}
                                            onChange={e => setData('publisher', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="text-sm font-medium mb-1.5 block">ISBN</label>
                                        <input
                                            type="text"
                                            className={inputClass('isbn')}
                                            value={data.isbn}
                                            onChange={e => setData('isbn', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium mb-1.5 block">Tahun Terbit</label>
                                        <input
                                            type="number"
                                            min="1900"
                                            max={new Date().getFullYear()}
                                            className={inputClass('year')}
                                            value={data.year}
                                            onChange={e => setData('year', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium mb-1.5 block">
                                            Stok <span className="text-destructive">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            className={inputClass('stock')}
                                            value={data.stock}
                                            onChange={e => setData('stock', e.target.value)}
                                        />
                                        {errors.stock && <p className="mt-1 text-xs text-destructive">{errors.stock}</p>}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm font-medium mb-1.5 block">
                                        Kategori <span className="text-destructive">*</span>
                                    </label>
                                    <select
                                        className={`${inputClass('category_id')} cursor-pointer`}
                                        value={data.category_id}
                                        onChange={e => setData('category_id', e.target.value)}
                                    >
                                        <option value="">Pilih kategori...</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="text-sm font-medium mb-1.5 block">
                                            Bahasa <span className="text-destructive">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Indonesia"
                                            className={inputClass('language')}
                                            value={data.language}
                                            onChange={e => setData('language', e.target.value)}
                                        />
                                        {(errors as any).language && <p className="mt-1 text-xs text-destructive">{(errors as any).language}</p>}
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium mb-1.5 block">Jumlah Halaman</label>
                                        <input
                                            type="number"
                                            min="1"
                                            placeholder="e.g. 320"
                                            className={inputClass('pages')}
                                            value={data.pages}
                                            onChange={e => setData('pages', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium mb-1.5 block">Lokasi Rak</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. R3-B12"
                                            className={inputClass('location')}
                                            value={data.location}
                                            onChange={e => setData('location', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm font-medium mb-1.5 block">Deskripsi / Sinopsis</label>
                                    <textarea
                                        rows={5}
                                        className={`${inputClass('description')} h-auto resize-none`}
                                        value={data.description}
                                        onChange={e => setData('description', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                        <Link
                            href={adminBukuIndex()}
                            className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-6 text-sm font-medium shadow-sm hover:bg-accent"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
