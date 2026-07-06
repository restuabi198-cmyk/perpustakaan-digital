import { Head, Link, useForm } from '@inertiajs/react';
import { index as katalogIndex } from '@/routes/katalog';
import { Search, Filter, BookX, SlidersHorizontal } from 'lucide-react';
import BookCard from '@/components/library/book-card';
import { FormEvent, useState } from 'react';
import { login } from '@/routes';

export default function KatalogIndex({ books, categories, filters }: {
    books: any; categories: any[]; filters: any;
}) {
    const { data, setData, get, processing } = useForm({
        search: filters.search || '',
        category: filters.category || '',
    });
    const [showFilter, setShowFilter] = useState(false);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        get(katalogIndex.url(), { preserveState: true });
    };

    return (
        <>
            <Head title="Katalog Buku — Perpustakaan Digital" />

            <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

                {/* Search Header */}
                <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-8">
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Katalog Buku
                        </h1>
                        <p className="mt-1.5 text-gray-500 dark:text-gray-400">
                            Temukan buku dari koleksi {books.total ?? books.data.length}+ judul milik perpustakaan kami.
                        </p>

                        <form onSubmit={submit} className="mt-6 flex flex-col sm:flex-row gap-3">
                            {/* Search input */}
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Cari judul, penulis, penerbit, atau ISBN..."
                                    className="h-12 w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 pl-12 pr-4 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                                    value={data.search}
                                    onChange={e => setData('search', e.target.value)}
                                />
                            </div>

                            {/* Category filter */}
                            <select
                                className="h-12 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 text-sm text-gray-700 dark:text-gray-300 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all sm:w-48"
                                value={data.category}
                                onChange={e => { setData('category', e.target.value); }}
                            >
                                <option value="">Semua Kategori</option>
                                {categories.map(c => (
                                    <option key={c.id} value={c.slug}>{c.name}</option>
                                ))}
                            </select>

                            <button type="submit" disabled={processing}
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors">
                                {processing ? (
                                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                ) : <Search className="h-4 w-4" />}
                                Cari
                            </button>
                        </form>

                        {/* Active filters */}
                        {(filters.search || filters.category) && (
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <span className="text-xs text-gray-500">Filter aktif:</span>
                                {filters.search && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 dark:bg-blue-900/40 border border-blue-200 dark:border-blue-700 px-3 py-1 text-xs font-medium text-blue-700 dark:text-blue-300">
                                        Kata kunci: "{filters.search}"
                                    </span>
                                )}
                                {filters.category && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 dark:bg-blue-900/40 border border-blue-200 dark:border-blue-700 px-3 py-1 text-xs font-medium text-blue-700 dark:text-blue-300">
                                        Kategori: {categories.find(c => c.slug === filters.category)?.name}
                                    </span>
                                )}
                                <Link href={katalogIndex.url()} className="text-xs text-red-500 hover:text-red-700 font-medium">
                                    × Hapus filter
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Grid Content */}
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
                    {books.data.length > 0 ? (
                        <>
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                                {books.data.map((book: any) => (
                                    <BookCard key={book.id} book={book} />
                                ))}
                            </div>

                            {/* Pagination */}
                            {books.links && books.links.length > 3 && (
                                <div className="mt-10 flex flex-col items-center gap-4">
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Menampilkan {books.from}–{books.to} dari {books.total} buku
                                    </p>
                                    <div className="flex items-center gap-1.5">
                                        {books.links.map((link: any, i: number) => (
                                            <Link key={i} href={link.url || '#'}
                                                className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors
                                                    ${link.active
                                                        ? 'border-blue-500 bg-blue-600 text-white shadow-sm'
                                                        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                                                    } ${!link.url ? 'pointer-events-none opacity-40' : ''}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-24 text-center">
                            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800 mb-6">
                                <BookX className="h-10 w-10 text-gray-300 dark:text-gray-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Tidak ada buku ditemukan</h3>
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 max-w-sm">
                                Coba ubah kata kunci pencarian atau pilih kategori yang berbeda.
                            </p>
                            <Link href={katalogIndex.url()}
                                className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors">
                                Lihat Semua Buku
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}