import { Head, Link, usePage } from '@inertiajs/react';
import LoanBadge from '@/components/library/loan-badge';
import {
    BookOpen, Users, Clock, ArrowRight, Library,
    CheckCircle2, AlertTriangle, TrendingUp, BookMarked
} from 'lucide-react';
import { index as adminPeminjamanIndex } from '@/routes/admin/peminjaman';
import { history as memberLoansHistory } from '@/routes/member/loans';
import { index as katalogIndex } from '@/routes/katalog';

function StatCard({ title, value, icon, description, color = 'blue' }: {
    title: string; value: number | string; icon: React.ReactNode;
    description?: string; color?: 'blue' | 'green' | 'yellow' | 'purple' | 'red';
}) {
    const colors = {
        blue:   'bg-blue-50   dark:bg-blue-900/20   text-blue-600   dark:text-blue-400',
        green:  'bg-green-50  dark:bg-green-900/20  text-green-600  dark:text-green-400',
        yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400',
        purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
        red:    'bg-red-50    dark:bg-red-900/20    text-red-600    dark:text-red-400',
    };

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${colors[color]}`}>
                    {icon}
                </div>
            </div>
            <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
                    {typeof value === 'number' ? value.toLocaleString('id-ID') : value}
                </p>
                {description && (
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{description}</p>
                )}
            </div>
        </div>
    );
}

function DataTable({ columns, rows, emptyText }: {
    columns: string[]; rows: React.ReactNode[][]; emptyText: string;
}) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                        {columns.map(col => (
                            <th key={col} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                {col}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {rows.length > 0 ? rows.map((cells, i) => (
                        <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                            {cells.map((cell, j) => (
                                <td key={j} className="px-5 py-3.5">{cell}</td>
                            ))}
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan={columns.length} className="px-5 py-10 text-center text-gray-400 dark:text-gray-500">
                                <Library className="mx-auto h-8 w-8 mb-2 opacity-40" />
                                {emptyText}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default function Dashboard({ stats, recentLoans, currentLoans }: any) {
    const { auth } = usePage().props as any;
    const user = auth?.user;
    const isAdminOrPetugas = user?.role === 'admin' || user?.role === 'petugas';

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 sm:p-6">

                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Selamat Datang, {user?.name}
                        </h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {isAdminOrPetugas
                                ? 'Ringkasan aktivitas perpustakaan hari ini.'
                                : 'Pantau peminjaman dan temukan buku baru untuk dibaca.'}
                        </p>
                    </div>
                    {!isAdminOrPetugas && (
                        <Link href={katalogIndex()}
                            className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors">
                            <BookMarked className="h-4 w-4" />
                            Jelajahi Katalog
                        </Link>
                    )}
                </div>

                {isAdminOrPetugas ? (
                    <>
                        {/* Admin Stats */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <StatCard title="Total Buku" value={stats.total_books} icon={<BookOpen className="h-5 w-5" />} description={`${stats.total_titles} judul berbeda`} color="blue" />
                            <StatCard title="Peminjaman Aktif" value={stats.active_loans} icon={<Clock className="h-5 w-5" />} color="yellow" />
                            <StatCard title="Menunggu Persetujuan" value={stats.pending_loans} icon={<CheckCircle2 className="h-5 w-5" />} color="purple" />
                            <StatCard title="Anggota Aktif" value={stats.total_members} icon={<Users className="h-5 w-5" />} color="green" />
                        </div>

                        {/* Overdue Alert */}
                        {stats.overdue_loans > 0 && (
                            <div className="flex items-start gap-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4">
                                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400">
                                    <AlertTriangle className="h-5 w-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-red-800 dark:text-red-300">
                                        {stats.overdue_loans} Peminjaman Melewati Batas Waktu
                                    </h3>
                                    <p className="mt-0.5 text-sm text-red-700 dark:text-red-400">
                                        Segera tindak lanjuti peminjaman yang terlambat untuk menghindari denda berlarut.
                                    </p>
                                </div>
                                <Link href={adminPeminjamanIndex()}
                                    className="flex-shrink-0 text-sm font-semibold text-red-700 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300">
                                    Lihat →
                                </Link>
                            </div>
                        )}

                        {/* Recent Loans Table */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                <div>
                                    <h2 className="font-semibold text-gray-900 dark:text-white">Peminjaman Terkini</h2>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Aktivitas peminjaman terbaru</p>
                                </div>
                                <Link href={adminPeminjamanIndex()}
                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
                                    Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                            <DataTable
                                columns={['Peminjam', 'Buku', 'Tanggal Pinjam', 'Status']}
                                rows={recentLoans?.map((loan: any) => [
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-xs font-bold text-blue-700 dark:text-blue-300">
                                            {loan.user?.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="font-medium text-gray-900 dark:text-white">{loan.user?.name}</span>
                                    </div>,
                                    <span className="text-gray-700 dark:text-gray-300 line-clamp-1">{loan.book?.title}</span>,
                                    <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                        {new Date(loan.loan_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </span>,
                                    <LoanBadge status={loan.status} />,
                                ]) ?? []}
                                emptyText="Tidak ada data peminjaman"
                            />
                        </div>
                    </>
                ) : (
                    <>
                        {/* Member Stats */}
                        <div className="grid gap-4 sm:grid-cols-3">
                            <StatCard title="Sedang Dipinjam" value={stats.active_loans} icon={<BookOpen className="h-5 w-5" />} color="blue" />
                            <StatCard title="Menunggu Persetujuan" value={stats.pending_loans} icon={<Clock className="h-5 w-5" />} color="yellow" />
                            <StatCard title="Total Selesai" value={stats.total_history} icon={<TrendingUp className="h-5 w-5" />} color="green" />
                        </div>

                        {/* Fine Alert */}
                        {stats.unpaid_fine > 0 && (
                            <div className="flex items-start gap-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4">
                                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400">
                                    <AlertTriangle className="h-5 w-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-red-800 dark:text-red-300">
                                        Anda memiliki tunggakan denda Rp {Number(stats.unpaid_fine).toLocaleString('id-ID')}
                                    </h3>
                                    <p className="mt-0.5 text-sm text-red-700 dark:text-red-400">
                                        Segera kembalikan buku yang telat dan lunasi denda di petugas perpustakaan.
                                    </p>
                                </div>
                                <Link href={memberLoansHistory()}
                                    className="flex-shrink-0 text-sm font-semibold text-red-700 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300">
                                    Lihat →
                                </Link>
                            </div>
                        )}

                        {/* Current Loans Table */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                <div>
                                    <h2 className="font-semibold text-gray-900 dark:text-white">Peminjaman Aktif Saya</h2>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Buku yang sedang Anda pinjam atau ajukan</p>
                                </div>
                                <Link href={memberLoansHistory()}
                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
                                    Riwayat Lengkap <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                            <DataTable
                                columns={['Buku', 'Tanggal Pinjam', 'Batas Kembali', 'Status']}
                                rows={currentLoans?.map((loan: any) => [
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded bg-blue-100 dark:bg-blue-900">
                                            <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <span className="font-medium text-gray-900 dark:text-white line-clamp-1">{loan.book?.title}</span>
                                    </div>,
                                    <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                        {new Date(loan.loan_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </span>,
                                    <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                        {new Date(loan.due_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </span>,
                                    <LoanBadge status={loan.status} />,
                                ]) ?? []}
                                emptyText="Anda tidak memiliki peminjaman aktif saat ini"
                            />
                        </div>
                    </>
                )}
            </div>
        </>
    );
}