import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { BookOpen, Download, Search, FileText } from 'lucide-react';
import ebookRoutes, { index as ebooksIndex } from '@/routes/member/ebooks';

interface Ebook {
    id: number;
    title: string;
    author: string;
    file_size?: number | null;
    cover_image?: string | null;
    book?: { title: string; category?: { name: string } | null } | null;
}

function formatFileSize(bytes?: number | null): string {
    if (!bytes) return '';
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export default function EbooksIndex({ ebooks, filters }: { ebooks: any; filters: any }) {
    const data = ebooks?.data ?? [];
    const { data: form, setData, get, processing } = useForm({
        search: filters?.search || '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        get(ebooksIndex.url(), { preserveState: true });
    };

    return (
        <>
            <Head title="E-Book" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 sm:p-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                            E-Book
                        </h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Unduh koleksi e-book yang tersedia untuk Anda.
                        </p>
                    </div>

                    <form onSubmit={submit} className="relative w-full sm:w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Cari judul atau penulis..."
                            className="h-10 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 pl-9 pr-3 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                            value={form.search}
                            onChange={(e) => setData('search', e.target.value)}
                        />
                    </form>
                </div>

                {/* Grid */}
                {data.length > 0 ? (
                    <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {data.map((ebook: Ebook) => (
                                <div key={ebook.id}
                                    className="group flex flex-col rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200">
                                    <div className="flex h-32 w-full items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700">
                                        {ebook.cover_image ? (
                                            <img src={`/storage/${ebook.cover_image}`} alt={ebook.title}
                                                className="h-full w-full object-cover" />
                                        ) : (
                                            <FileText className="h-10 w-10 text-white/70" />
                                        )}
                                    </div>
                                    <div className="flex flex-1 flex-col gap-1 p-4">
                                        <h3 className="text-sm font-semibold leading-snug text-gray-900 dark:text-white line-clamp-2">
                                            {ebook.title}
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{ebook.author}</p>
                                        <div className="flex-1" />
                                        <div className="flex items-center justify-between pt-3 mt-2 border-t border-gray-100 dark:border-gray-700">
                                            <span className="text-xs text-gray-400">{formatFileSize(ebook.file_size)}</span>
                                            <a href={ebookRoutes.download.url(ebook.id)}
                                                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700 transition-colors">
                                                <Download className="h-3.5 w-3.5" />
                                                Unduh
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {ebooks.links && ebooks.links.length > 3 && (
                            <div className="mt-4 flex flex-col items-center gap-4">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Menampilkan {ebooks.from}–{ebooks.to} dari {ebooks.total} e-book
                                </p>
                                <div className="flex items-center gap-1.5">
                                    {ebooks.links.map((link: any, i: number) => (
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
                    <div className="flex flex-col items-center justify-center py-20 text-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-700 mb-4">
                            <BookOpen className="h-8 w-8 text-gray-300 dark:text-gray-500" />
                        </div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">Belum ada e-book tersedia</h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Coba lagi nanti atau ubah kata kunci pencarian.</p>
                    </div>
                )}
            </div>
        </>
    );
}
