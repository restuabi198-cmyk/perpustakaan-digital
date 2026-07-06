import { Head, useForm } from '@inertiajs/react';
import { index as laporanIndex } from '@/routes/admin/laporan';
import { excel as exportExcelRoute, print as exportPrintRoute } from '@/routes/admin/laporan/export';
import { FormEvent } from 'react';
import { BookOpen, AlertCircle, TrendingUp, DollarSign, CheckCircle, Download, Printer } from 'lucide-react';

interface Summary {
    total_peminjaman: number;
    total_dikembalikan: number;
    total_aktif: number;
    total_terlambat: number;
    total_denda: number;
    denda_belum_lunas: number;
    total_koleksi: number;
    koleksi_tersedia: number;
}

interface PopularBook {
    book_id: number;
    total: number;
    book: { title: string; author: string; cover_image: string | null } | null;
}

export default function LaporanIndex({
    summary,
    bukuPalingDipinjam,
    filters,
}: {
    summary: Summary;
    bukuPalingDipinjam: PopularBook[];
    filters: { from: string; to: string };
}) {
    const { data, setData, get, processing } = useForm({
        from: filters.from,
        to: filters.to,
    });

    const handleFilter = (e: FormEvent) => {
        e.preventDefault();
        get(laporanIndex.url(), { preserveState: true });
    };

    /** Bangun URL export dengan query string from & to yang aktif */
    const exportUrl = (type: 'excel' | 'print') => {
        const query = { query: { from: data.from, to: data.to } };
        return type === 'excel'
            ? exportExcelRoute.url(query)
            : exportPrintRoute.url(query);
    };

    const handleExportExcel = () => {
        window.location.href = exportUrl('excel');
    };

    const handlePrint = () => {
        window.open(exportUrl('print'), '_blank', 'noopener,noreferrer');
    };

    const statCards = [
        { label: 'Total Peminjaman', value: summary.total_peminjaman, icon: BookOpen, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
        { label: 'Dikembalikan', value: summary.total_dikembalikan, icon: CheckCircle, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20' },
        { label: 'Sedang Dipinjam', value: summary.total_aktif, icon: TrendingUp, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
        { label: 'Terlambat', value: summary.total_terlambat, icon: AlertCircle, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20' },
        { label: 'Total Denda (Rp)', value: `Rp ${Number(summary.total_denda).toLocaleString('id-ID')}`, icon: DollarSign, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20' },
        { label: 'Denda Belum Lunas', value: `Rp ${Number(summary.denda_belum_lunas).toLocaleString('id-ID')}`, icon: AlertCircle, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-900/20' },
        { label: 'Total Koleksi', value: summary.total_koleksi, icon: BookOpen, color: 'text-gray-600 dark:text-gray-400', bg: 'bg-gray-50 dark:bg-gray-700/40' },
        { label: 'Koleksi Tersedia', value: summary.koleksi_tersedia, icon: CheckCircle, color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-900/20' },
    ];

    return (
        <>
            <Head title="Laporan Perpustakaan" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 sm:p-6">
                {/* Header */}
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Laporan Perpustakaan</h1>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Statistik peminjaman dan koleksi dalam rentang periode tertentu.
                            </p>
                        </div>

                        {/* Export buttons */}
                        <div className="flex items-center gap-2 flex-wrap">
                            <button
                                id="btn-export-excel"
                                type="button"
                                onClick={handleExportExcel}
                                className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
                            >
                                <Download className="h-4 w-4" />
                                Export Excel
                            </button>
                            <button
                                id="btn-print-pdf"
                                type="button"
                                onClick={handlePrint}
                                className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-900/20 text-sm font-medium text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
                            >
                                <Printer className="h-4 w-4" />
                                Cetak / PDF
                            </button>
                        </div>
                    </div>

                    {/* Filter periode */}
                    <form onSubmit={handleFilter} className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1">
                            <label className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">Dari</label>
                            <input
                                type="date"
                                value={data.from}
                                onChange={e => setData('from', e.target.value)}
                                className="h-9 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>
                        <div className="flex items-center gap-1">
                            <label className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">Sampai</label>
                            <input
                                type="date"
                                value={data.to}
                                onChange={e => setData('to', e.target.value)}
                                className="h-9 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="h-9 px-4 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                            Tampilkan
                        </button>
                    </form>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {statCards.map(({ label, value, icon: Icon, color, bg }) => (
                        <div key={label} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm p-4">
                            <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${bg} mb-3`}>
                                <Icon className={`h-5 w-5 ${color}`} />
                            </div>
                            <div className="text-xl font-bold text-gray-900 dark:text-white">{value}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
                        </div>
                    ))}
                </div>

                {/* Buku Paling Banyak Dipinjam */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                        <h2 className="font-semibold text-gray-900 dark:text-white">Buku Paling Banyak Dipinjam</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Dalam periode yang dipilih</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Peringkat</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Buku</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Penulis</th>
                                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total Dipinjam</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {bukuPalingDipinjam.length > 0 ? bukuPalingDipinjam.map((item, index) => (
                                    <tr key={item.book_id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                                                index === 0 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                                index === 1 ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300' :
                                                index === 2 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                                                'bg-gray-50 text-gray-500 dark:bg-gray-800 dark:text-gray-500'
                                            }`}>
                                                #{index + 1}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="font-medium text-gray-900 dark:text-white line-clamp-1">
                                                {item.book?.title ?? `Buku #${item.book_id}`}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                                            {item.book?.author ?? '—'}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 dark:bg-blue-900/30 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
                                                {item.total}× dipinjam
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={4} className="px-5 py-12 text-center">
                                            <BookOpen className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600 mb-2" />
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Belum ada data peminjaman pada periode ini.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
