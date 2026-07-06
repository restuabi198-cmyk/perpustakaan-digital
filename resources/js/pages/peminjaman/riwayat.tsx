import { Head, Link } from '@inertiajs/react';
import LoanBadge from '@/components/library/loan-badge';
import { BookOpen, Clock, Library, ArrowLeft } from 'lucide-react';
import { index as katalogIndex } from '@/routes/katalog';

export default function Riwayat({ loans }: { loans: any }) {
    const data = Array.isArray(loans) ? loans : loans?.data ?? [];

    return (
        <>
            <Head title="Riwayat Peminjaman" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 sm:p-6">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Riwayat Peminjaman
                        </h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Semua aktivitas peminjaman buku Anda.
                        </p>
                    </div>
                    <Link href={katalogIndex()}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <BookOpen className="h-4 w-4" />
                        Cari Buku Baru
                    </Link>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Total Pinjam', value: data.length, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                        { label: 'Selesai', value: data.filter((l: any) => l.status === 'returned').length, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20' },
                        { label: 'Aktif', value: data.filter((l: any) => l.status === 'approved').length, color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
                    ].map(stat => (
                        <div key={stat.label} className={`flex flex-col items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700 ${stat.bg} p-4 text-center`}>
                            <div className={`text-2xl font-bold tabular-nums ${stat.color}`}>{stat.value}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Table */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
                    {data.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                        {['Buku', 'Tanggal Pinjam', 'Batas Kembali', 'Tanggal Kembali', 'Status', 'Denda'].map(col => (
                                            <th key={col} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                                {col}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {data.map((loan: any) => (
                                        <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                            {/* Buku */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-8 flex-shrink-0 items-center justify-center rounded bg-blue-100 dark:bg-blue-900">
                                                        <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-medium text-gray-900 dark:text-white line-clamp-1">{loan.book?.title}</div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">{loan.book?.author}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            {/* Tanggal Pinjam */}
                                            <td className="px-5 py-4 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                                                {new Date(loan.loan_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </td>
                                            {/* Batas Kembali */}
                                            <td className="px-5 py-4 whitespace-nowrap">
                                                <span className={loan.status === 'overdue' ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-600 dark:text-gray-400'}>
                                                    {new Date(loan.due_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </span>
                                            </td>
                                            {/* Tanggal Kembali */}
                                            <td className="px-5 py-4 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                                                {loan.return_date
                                                    ? new Date(loan.return_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                                                    : <span className="text-gray-300 dark:text-gray-600">—</span>
                                                }
                                            </td>
                                            {/* Status */}
                                            <td className="px-5 py-4">
                                                <LoanBadge status={loan.status} />
                                            </td>
                                            {/* Denda */}
                                            <td className="px-5 py-4 whitespace-nowrap">
                                                {loan.status === 'returned' ? (
                                                    Number(loan.fine) > 0 ? (
                                                        <div className="flex flex-col">
                                                            <span className="font-medium text-gray-900 dark:text-white">
                                                                Rp {Number(loan.fine).toLocaleString('id-ID')}
                                                            </span>
                                                            <span className={loan.fine_paid ? 'text-xs text-green-600 dark:text-green-400' : 'text-xs text-red-600 dark:text-red-400 font-medium'}>
                                                                {loan.fine_paid ? 'Lunas' : 'Belum lunas'}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-300 dark:text-gray-600">—</span>
                                                    )
                                                ) : Number(loan.calculated_fine) > 0 ? (
                                                    <div className="flex flex-col">
                                                        <span className="font-medium text-red-600 dark:text-red-400">
                                                            Rp {Number(loan.calculated_fine).toLocaleString('id-ID')}
                                                        </span>
                                                        <span className="text-xs text-red-500 dark:text-red-400">Berjalan, belum dikembalikan</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-300 dark:text-gray-600">—</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-700 mb-4">
                                <Library className="h-8 w-8 text-gray-300 dark:text-gray-500" />
                            </div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">Belum ada riwayat peminjaman</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Mulai pinjam buku dari katalog kami.</p>
                            <Link href={katalogIndex()}
                                className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors">
                                <BookOpen className="h-4 w-4" />
                                Jelajahi Katalog
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}