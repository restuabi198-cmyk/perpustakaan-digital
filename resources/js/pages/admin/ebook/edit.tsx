import { Head, Link, useForm } from '@inertiajs/react';
import { index as adminEbookIndex, update as adminEbookUpdate } from '@/routes/admin/ebook';
import { ArrowLeft, Upload, FileText, File as FileIcon } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';

interface BookOption {
    id: number;
    title: string;
    author: string;
}

interface EbookData {
    id: number;
    book_id: number | null;
    title: string;
    author: string;
    file_path: string;
    file_size: number | null;
    cover_image: string | null;
    is_active: boolean;
}

function formatFileSize(bytes?: number | null): string {
    if (!bytes) return '';
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(2)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export default function EbookEdit({ ebook, books }: { ebook: EbookData; books: BookOption[] }) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        book_id: ebook.book_id ? String(ebook.book_id) : '',
        title: ebook.title,
        author: ebook.author,
        ebook_file: null as File | null,
        cover_image: null as File | null,
        is_active: ebook.is_active,
    });

    const [coverPreview, setCoverPreview] = useState<string | null>(
        ebook.cover_image ? `/storage/${ebook.cover_image}` : null
    );
    const coverInputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(adminEbookUpdate.url({ ebook: ebook.id }));
    };

    const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setData('cover_image', file);
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => setCoverPreview(ev.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setData('ebook_file', e.target.files?.[0] || null);
    };

    const currentFileName = ebook.file_path.split('/').pop();

    const inputClass = (field: string) =>
        `flex h-10 w-full rounded-md border px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus:outline-none focus:ring-1 ${
            (errors as any)[field]
                ? 'border-destructive focus:ring-destructive bg-destructive/5'
                : 'border-input bg-background focus:border-primary focus:ring-primary'
        }`;

    return (
        <>
            <Head title={`Edit E-book — ${ebook.title}`} />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                    <Link
                        href={adminEbookIndex()}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-input bg-background shadow-sm hover:bg-accent"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Edit E-book</h1>
                        <p className="text-sm text-muted-foreground">Perbarui data atau ganti file e-book.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} encType="multipart/form-data">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Cover + File */}
                        <div className="lg:col-span-1">
                            <div className="rounded-xl border bg-card shadow-sm p-6">
                                <h2 className="font-semibold mb-4">Sampul E-book</h2>
                                <div
                                    onClick={() => coverInputRef.current?.click()}
                                    className="relative cursor-pointer group rounded-lg border-2 border-dashed border-input hover:border-primary transition-colors overflow-hidden aspect-[2/3] flex items-center justify-center bg-muted/30"
                                >
                                    {coverPreview ? (
                                        <img src={coverPreview} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground group-hover:text-primary transition-colors p-4 text-center">
                                            <FileText className="h-10 w-10" />
                                            <span className="text-sm font-medium">Klik untuk upload</span>
                                            <span className="text-xs">JPG, PNG, WEBP (maks. 2MB)</span>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Upload className="h-8 w-8 text-white" />
                                    </div>
                                </div>
                                <input
                                    ref={coverInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleCoverChange}
                                />
                                {(errors as any).cover_image && (
                                    <p className="mt-2 text-xs text-destructive">{(errors as any).cover_image}</p>
                                )}
                            </div>

                            {/* File E-book */}
                            <div className="rounded-xl border bg-card shadow-sm p-6 mt-4">
                                <h2 className="font-semibold mb-4">File E-book</h2>
                                <div className="flex items-center gap-3 rounded-lg border p-3 bg-muted/30 mb-3">
                                    <FileIcon className="h-6 w-6 flex-shrink-0 text-muted-foreground" />
                                    <div className="min-w-0">
                                        <p className="text-xs font-medium truncate">{currentFileName}</p>
                                        <p className="text-xs text-muted-foreground">{formatFileSize(ebook.file_size)} · file saat ini</p>
                                    </div>
                                </div>
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`flex items-center gap-3 rounded-lg border-2 border-dashed p-4 cursor-pointer transition-colors ${
                                        (errors as any).ebook_file
                                            ? 'border-destructive bg-destructive/5'
                                            : 'border-input hover:border-primary'
                                    }`}
                                >
                                    <Upload className="h-6 w-6 flex-shrink-0 text-muted-foreground" />
                                    <div className="min-w-0">
                                        {data.ebook_file ? (
                                            <>
                                                <p className="text-sm font-medium truncate">{data.ebook_file.name}</p>
                                                <p className="text-xs text-muted-foreground">{formatFileSize(data.ebook_file.size)} (baru)</p>
                                            </>
                                        ) : (
                                            <>
                                                <p className="text-sm font-medium">Ganti file (opsional)</p>
                                                <p className="text-xs text-muted-foreground">PDF atau EPUB, maks. 50MB</p>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf,.epub,application/pdf,application/epub+zip"
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                                {(errors as any).ebook_file && (
                                    <p className="mt-2 text-xs text-destructive">{(errors as any).ebook_file}</p>
                                )}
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
                                <p className="text-xs text-muted-foreground mt-1">
                                    {data.is_active ? 'E-book dapat diunduh oleh anggota.' : 'E-book disembunyikan dari anggota.'}
                                </p>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="lg:col-span-2 rounded-xl border bg-card shadow-sm p-6">
                            <h2 className="font-semibold mb-4">Informasi E-book</h2>
                            <div className="grid gap-4">
                                <div>
                                    <label className="text-sm font-medium mb-1.5 block">
                                        Judul E-book <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Masukkan judul e-book"
                                        className={inputClass('title')}
                                        value={data.title}
                                        onChange={e => setData('title', e.target.value)}
                                    />
                                    {errors.title && <p className="mt-1 text-xs text-destructive">{errors.title}</p>}
                                </div>

                                <div>
                                    <label className="text-sm font-medium mb-1.5 block">
                                        Penulis <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Nama penulis"
                                        className={inputClass('author')}
                                        value={data.author}
                                        onChange={e => setData('author', e.target.value)}
                                    />
                                    {errors.author && <p className="mt-1 text-xs text-destructive">{errors.author}</p>}
                                </div>

                                <div>
                                    <label className="text-sm font-medium mb-1.5 block">Kaitkan dengan Buku Fisik (opsional)</label>
                                    <select
                                        className={`${inputClass('book_id')} cursor-pointer`}
                                        value={data.book_id}
                                        onChange={e => setData('book_id', e.target.value)}
                                    >
                                        <option value="">Tidak dikaitkan</option>
                                        {books.map(book => (
                                            <option key={book.id} value={book.id}>{book.title} — {book.author}</option>
                                        ))}
                                    </select>
                                    {(errors as any).book_id && <p className="mt-1 text-xs text-destructive">{(errors as any).book_id}</p>}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                        <Link
                            href={adminEbookIndex()}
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
