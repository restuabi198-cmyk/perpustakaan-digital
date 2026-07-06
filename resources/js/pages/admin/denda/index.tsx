import { Head, useForm } from '@inertiajs/react';
import { index as dendaIndex, pay as dendaPay } from '@/routes/admin/denda';
import LoanBadge from '@/components/library/loan-badge';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface Loan {
    id: number;
    fine: number;
    fine_paid: boolean;
    fine_paid_at: string | null;
    due_date: string;
    returned_at: string | null;
    user: { name: string; member_id: string | null };
    book: { title: string };
    status: string;
}

export default function DendaIndex({ loans }: { loans: { data: Loan[]; links: any[]; total: number; from: number; to: number } }) {
    const { post, processing } = useForm();
    const [processingId, setProcessingId] = [null as number | null, (id: number | null) => {}];

    const handlePay = (id: number) => {
        if (confirm('Tandai denda ini sudah dibayar?')) {
            post(dendaPay.url({ loan: id }), { preserveScroll: true });
        }
    };

    return (
        <>
            <Head title="Manajemen Denda" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 sm:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Manajemen Denda</h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Daftar peminjaman dengan denda yang belum dibayar.
                    </p>
                </div>

                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                    {['ID', 'Anggota', 'Buku', 'Tgl Kembali', 'Jumlah Denda', 'Status Denda', 'Aksi'].map((col, i) => (
                                        <th key={col} className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 ${i === 6 ? 'text-right' : 'text-left'}`}>
                                            {col}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {loans.data.length > 0 ? loans.data.map((loan) => (
                                    <tr key={loan.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">#{loan.id}</td>
                                        <td className="px-5 py-4">
                                            <div className="font-medium text-gray-900 dark:text-white">{loan.user?.name}</div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">{loan.user?.member_id ?? '—'}</div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="line-clamp-1 text-gray-900 dark:text-white">{loan.book?.title}</div>
                                        </td>
                                        <td className="px-5 py-4 text-gray-600 dark:text-gray-300 text-xs">
                                            {loan.returned_at
                                                ? new Date(loan.returned_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                                                : '—'}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="font-semibold text-red-600 dark:text-red-400">
                                                Rp {Number(loan.fine).toLocaleString('id-ID')}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            {loan.fine_paid ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 dark:bg-green-900/30 px-2.5 py-1 text-xs font-semibold text-green-700 dark:text-green-400">
                                                    <CheckCircle className="h-3.5 w-3.5" />
                                                    Lunas
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 dark:bg-red-900/30 px-2.5 py-1 text-xs font-semibold text-red-700 dark:text-red-400">
                                                    <AlertCircle className="h-3.5 w-3.5" />
                                                    Belum Lunas
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            {!loan.fine_paid && (
                                                <button
                                                    onClick={() => handlePay(loan.id)}
                                                    disabled={processing}
                                                    className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                                                >
                                                    <CheckCircle className="h-3.5 w-3.5" />
                                                    Tandai Lunas
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={7} className="px-5 py-14 text-center">
                                            <CheckCircle className="mx-auto h-10 w-10 text-green-300 dark:text-green-700 mb-3" />
                                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Tidak ada denda yang tertunggak</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {loans.links && loans.links.length > 3 && (
                        <div className="flex items-center justify-between px-5 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Menampilkan {loans.from}–{loans.to} dari {loans.total} data
                            </p>
                            <div className="flex items-center gap-1">
                                {loans.links.map((link: any, i: number) => (
                                    <a key={i} href={link.url || '#'}
                                        className={`flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-medium transition-colors
                                            ${link.active ? 'border-blue-500 bg-blue-600 text-white' : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'}
                                            ${!link.url ? 'pointer-events-none opacity-40' : ''}`}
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
