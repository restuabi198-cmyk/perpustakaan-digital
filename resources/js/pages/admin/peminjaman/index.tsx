import { Head, Link, useForm, usePage } from '@inertiajs/react';
import LoanBadge from '@/components/library/loan-badge';
import { approve as adminPeminjamanApprove, reject as adminPeminjamanReject, returnMethod as adminPeminjamanReturn, index as adminPeminjamanIndex } from '@/routes/admin/peminjaman';
import { Search, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { FormEvent, useState } from 'react';

export default function PeminjamanIndex({ loans, filters }: { loans: any, filters: any }) {
    const { auth } = usePage().props;
    const { data, setData, get } = useForm({
        search: filters.search || '',
        status: filters.status || '',
    });

    const [processingId, setProcessingId] = useState<number | null>(null);
    const { post } = useForm();
    const rejectForm = useForm({ rejection_reason: '' });
    
    const [rejectingId, setRejectingId] = useState<number | null>(null);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        get(adminPeminjamanIndex.url(), { preserveState: true });
    };

    const handleApprove = (id: number) => {
        if (confirm('Setujui peminjaman ini?')) {
            setProcessingId(id);
            post(adminPeminjamanApprove.url({ loan: id }), {
                preserveScroll: true,
                onFinish: () => setProcessingId(null)
            });
        }
    };

    const handleReturn = (id: number) => {
        if (confirm('Konfirmasi pengembalian buku?')) {
            setProcessingId(id);
            post(adminPeminjamanReturn.url({ loan: id }), {
                preserveScroll: true,
                onFinish: () => setProcessingId(null)
            });
        }
    };

    const submitReject = (e: FormEvent) => {
        e.preventDefault();
        if (rejectingId) {
            setProcessingId(rejectingId);
            rejectForm.post(adminPeminjamanReject.url({ loan: rejectingId }), {
                preserveScroll: true,
                onSuccess: () => {
                    setRejectingId(null);
                    rejectForm.reset();
                },
                onFinish: () => setProcessingId(null),
            });
        }
    };

    return (
        <>
            <Head title="Manajemen Peminjaman" />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="mb-4">
                    <h1 className="text-2xl font-bold tracking-tight">Manajemen Peminjaman</h1>
                    <p className="text-muted-foreground mt-1">Persetujuan dan pengembalian buku.</p>
                </div>

                <div className="rounded-xl border bg-card shadow-sm overflow-hidden flex flex-col h-full">
                    <div className="p-4 border-b bg-muted/20">
                        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 max-w-2xl">
                            <div className="relative flex-1">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="Cari peminjam atau buku..."
                                    className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm shadow-sm transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    value={data.search}
                                    onChange={e => setData('search', e.target.value)}
                                />
                            </div>
                            <div className="flex gap-2">
                                <select
                                    className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-sm transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    value={data.status}
                                    onChange={e => setData('status', e.target.value)}
                                >
                                    <option value="">Semua Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="approved">Dipinjam (Aktif)</option>
                                    <option value="returned">Dikembalikan</option>
                                    <option value="overdue">Terlambat</option>
                                    <option value="rejected">Ditolak</option>
                                </select>
                                <button type="submit" className="inline-flex h-9 items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground shadow-sm hover:bg-secondary/80">
                                    Filter
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="overflow-x-auto flex-1">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-muted/50 text-muted-foreground border-b">
                                <tr>
                                    <th className="px-6 py-3 font-medium whitespace-nowrap">ID Pinjam</th>
                                    <th className="px-6 py-3 font-medium whitespace-nowrap">Peminjam</th>
                                    <th className="px-6 py-3 font-medium whitespace-nowrap min-w-[200px]">Buku</th>
                                    <th className="px-6 py-3 font-medium whitespace-nowrap">Periode Pinjam</th>
                                    <th className="px-6 py-3 font-medium whitespace-nowrap">Status</th>
                                    <th className="px-6 py-3 font-medium whitespace-nowrap text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {loans.data.length > 0 ? (
                                    loans.data.map((loan: any) => (
                                        <tr key={loan.id} className="hover:bg-muted/50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap font-medium">#{loan.id}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div>{loan.user?.name}</div>
                                                <div className="text-xs text-muted-foreground">{loan.user?.member_id}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium line-clamp-1">{loan.book?.title}</div>
                                                <div className="text-xs text-muted-foreground">Stok: {loan.book?.stock}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                                                <div className="text-xs">Mulai: {new Date(loan.loan_date).toLocaleDateString('id-ID')}</div>
                                                <div className="text-xs">Batas: <span className={loan.status === 'overdue' ? 'text-red-500 font-bold' : ''}>{new Date(loan.due_date).toLocaleDateString('id-ID')}</span></div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <LoanBadge status={loan.status} />
                                            </td>
                                                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                 <div className="flex items-center justify-end gap-2">
                                                     {loan.status === 'pending' && (
                                                         <>
                                                             <button
                                                                 onClick={() => handleApprove(loan.id)}
                                                                 disabled={processingId === loan.id || loan.book?.stock <= 0}
                                                                 className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-[var(--color-success)] px-3 text-xs font-medium text-white shadow-sm hover:bg-[var(--color-success)]/90 disabled:opacity-50 transition-colors"
                                                                 title={loan.book?.stock <= 0 ? "Stok habis" : "Setujui"}
                                                             >
                                                                 <CheckCircle className="h-3.5 w-3.5" />
                                                                 Setujui
                                                             </button>
                                                             <button
                                                                 onClick={() => setRejectingId(loan.id)}
                                                                 disabled={processingId === loan.id}
                                                                 className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-[var(--color-danger)] px-3 text-xs font-medium text-white shadow-sm hover:bg-[var(--color-danger)]/90 disabled:opacity-50 transition-colors"
                                                             >
                                                                 <XCircle className="h-3.5 w-3.5" />
                                                                 Tolak
                                                             </button>
                                                         </>
                                                     )}
                                                     
                                                     {(loan.status === 'approved' || loan.status === 'overdue') && (
                                                         <button
                                                             onClick={() => handleReturn(loan.id)}
                                                             disabled={processingId === loan.id}
                                                             className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50 transition-colors"
                                                         >
                                                             <RotateCcw className="h-3.5 w-3.5" />
                                                             Kembalikan
                                                         </button>
                                                     )}
                                                 </div>
                                             </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                                            Tidak ada data peminjaman yang ditemukan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {loans.links && loans.links.length > 3 && (
                        <div className="border-t p-4 flex justify-end bg-muted/20">
                            <div className="flex gap-1">
                                {loans.links.map((link: any, i: number) => (
                                    <Link
                                        key={i}
                                        href={link.url || '#'}
                                        className={`flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-xs font-medium ${
                                            link.active 
                                                ? 'border-primary bg-primary text-primary-foreground' 
                                                : 'border-input bg-background hover:bg-accent hover:text-accent-foreground'
                                        } ${!link.url ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Reject */}
            {rejectingId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-xl bg-background p-6 shadow-lg">
                        <h2 className="text-xl font-bold mb-4">Tolak Peminjaman</h2>
                        
                        <form onSubmit={submitReject}>
                            <div className="mb-6">
                                <label htmlFor="rejection_reason" className="block text-sm font-medium mb-2">Alasan Penolakan</label>
                                <textarea
                                    id="rejection_reason"
                                    required
                                    rows={3}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="Kenapa peminjaman ini ditolak?"
                                    value={rejectForm.data.rejection_reason}
                                    onChange={e => rejectForm.setData('rejection_reason', e.target.value)}
                                ></textarea>
                            </div>
                            
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setRejectingId(null)}
                                    className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processingId === rejectingId || !rejectForm.data.rejection_reason}
                                    className="inline-flex h-10 items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700 disabled:opacity-50"
                                >
                                    Tolak Peminjaman
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
