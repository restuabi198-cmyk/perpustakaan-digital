import { Head, Link, useForm } from '@inertiajs/react';
import {
    create as adminBukuCreate, edit as adminBukuEdit,
    destroy as adminBukuDestroy, index as adminBukuIndex
} from '@/routes/admin/buku';
import { Plus, Search, Edit2, Trash2, BookOpen, Package } from 'lucide-react';
import { FormEvent } from 'react';

export default function BukuIndex({ books, filters }: { books: any; filters: any }) {
    const { data, setData, get } = useForm({ search: filters.search || '' });
    const { delete: destroy } = useForm();

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        get(adminBukuIndex.url(), { preserveState: true });
    };

    const handleDelete = (id: number) => {
        if (confirm('Yakin ingin menghapus buku ini? Tindakan ini tidak dapat dibatalkan.')) {
            destroy(adminBukuDestroy.url({ book: id }), { preserveScroll: true });
        }
    };

    return (
        <>
            <Head title="Manajemen Buku" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 sm:p-6">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Manajemen Buku</h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Kelola seluruh koleksi buku dalam sistem perpustakaan.
                        </p>
                    </div>
                    <Link href={adminBukuCreate()}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors">
                        <Plus className="h-4 w-4" />
                        Tambah Buku
                    </Link>
                </div>

                {/* Table Card */}
                <div className="flex flex-col rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">

                    {/* Toolbar */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                        <form onSubmit={handleSearch} className="flex gap-2 w-full sm:max-w-sm">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Cari judul, penulis, atau ISBN..."
                                    className="h-9 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 pl-9 pr-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                                    value={data.search}
                                    onChange={e => setData('search', e.target.value)}
                                />
                            </div>
                            <button type="submit"
                                className="h-9 px-4 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
                                Cari
                            </button>
                        </form>
                        <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                            {books.total ?? books.data.length} buku ditemukan
                        </span>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                    {['Buku', 'Kategori', 'ISBN / Tahun', 'Stok', 'Status', 'Aksi'].map((col, i) => (
                                        <th key={col} className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 ${i === 5 ? 'text-right' : 'text-left'}`}>
                                            {col}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {books.data.length > 0 ? books.data.map((book: any) => (
                                    <tr key={book.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        {/* Buku */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                {book.cover_image ? (
                                                    <img src={`/storage/${book.cover_image}`} alt=""
                                                        className="h-12 w-9 flex-shrink-0 rounded object-cover shadow-sm" />
                                                ) : (
                                                    <div className="flex h-12 w-9 flex-shrink-0 items-center justify-center rounded bg-gray-100 dark:bg-gray-700">
                                                        <BookOpen className="h-4 w-4 text-gray-400" />
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <div className="font-semibold text-gray-900 dark:text-white line-clamp-1">{book.title}</div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mt-0.5">{book.author}</div>
                                                </div>
                                            </div>
                                        </td>
                                        {/* Kategori */}
                                        <td className="px-5 py-4">
                                            <span className="inline-flex rounded-full bg-gray-100 dark:bg-gray-700 px-2.5 py-1 text-xs font-medium text-gray-700 dark:text-gray-300">
                                                {book.category?.name ?? '—'}
                                            </span>
                                        </td>
                                        {/* ISBN / Tahun */}
                                        <td className="px-5 py-4">
                                            <div className="text-gray-700 dark:text-gray-300">{book.isbn || '—'}</div>
                                            <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{book.year || '—'}</div>
                                        </td>
                                        {/* Stok */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-1.5" title={`${book.stock} tersedia untuk dipinjam sekarang, dari total ${book.total_stock} eksemplar`}>
                                                <Package className="h-3.5 w-3.5 text-gray-400" />
                                                <span className={`font-semibold ${book.stock <= 0 ? 'text-red-600 dark:text-red-400' : book.stock <= 2 ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-900 dark:text-white'}`}>
                                                    {book.stock}
                                                </span>
                                                <span className="text-xs text-gray-400">tersedia / {book.total_stock} total</span>
                                            </div>
                                        </td>
                                        {/* Status */}
                                        <td className="px-5 py-4">
                                            {book.is_active ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 dark:bg-green-900/30 px-2.5 py-1 text-xs font-semibold text-green-700 dark:text-green-400">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                                                    Aktif
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 dark:bg-gray-700 px-2.5 py-1 text-xs font-semibold text-gray-600 dark:text-gray-400">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                                                    Inaktif
                                                </span>
                                            )}
                                        </td>
                                        {/* Aksi */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link href={adminBukuEdit({ book: book.id })}
                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 transition-colors"
                                                    title="Edit buku">
                                                    <Edit2 className="h-3.5 w-3.5" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(book.id)}
                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-red-50 hover:border-red-300 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400 transition-colors"
                                                    title="Hapus buku">
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-14 text-center">
                                            <BookOpen className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600 mb-3" />
                                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Tidak ada buku ditemukan</p>
                                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Coba ubah kata kunci pencarian atau tambah buku baru.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {books.links && books.links.length > 3 && (
                        <div className="flex items-center justify-between px-5 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Menampilkan {books.from}–{books.to} dari {books.total} buku
                            </p>
                            <div className="flex items-center gap-1">
                                {books.links.map((link: any, i: number) => (
                                    <Link key={i} href={link.url || '#'}
                                        className={`flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-medium transition-colors
                                            ${link.active
                                                ? 'border-blue-500 bg-blue-600 text-white'
                                                : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
                                            } ${!link.url ? 'pointer-events-none opacity-40' : ''}`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}