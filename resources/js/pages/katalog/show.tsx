import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { login } from '@/routes';
import { index as katalogIndex } from '@/routes/katalog';
import { store as memberLoansStore } from '@/routes/member/loans';
import { store as memberReservationsStore, cancel as memberReservationsCancel } from '@/routes/member/reservations';
import { store as memberReviewsStore, destroy as memberReviewsDestroy } from '@/routes/member/reviews';
import { BookOpen, ArrowLeft, Bookmark, Hash, Layers, Languages, Building2, UserCircle, Star, MessageSquare } from 'lucide-react';
import BookCard from '@/components/library/book-card';
import { useState, FormEvent } from 'react';
import { router } from '@inertiajs/react';

export default function KatalogShow({ 
    book, relatedBooks, reviews = [], userReview, avgRating, userReservation, queuePosition, canBorrow = false
}: { 
    book: any, relatedBooks: any[], reviews?: any[], userReview?: any, avgRating?: number, userReservation?: any, queuePosition?: number, canBorrow?: boolean
}) {
    const { auth } = usePage().props;
    const [isPinjamModalOpen, setIsPinjamModalOpen] = useState(false);
    
    const { data, setData, post, processing, reset, errors } = useForm({
        book_id: book.id,
        notes: '',
    });

    const submitPinjam = (e: FormEvent) => {
        e.preventDefault();
        post(memberLoansStore.url(), {
            onSuccess: () => setIsPinjamModalOpen(false),
        });
    };

    const handleAntre = () => {
        if(confirm('Antre untuk meminjam buku ini? Anda akan diberi notifikasi jika buku sudah tersedia.')) {
            router.post(memberReservationsStore.url(), { book_id: book.id });
        }
    };

    const handleBatalAntre = () => {
        if(confirm('Batalkan antrean Anda untuk buku ini?')) {
            router.delete(memberReservationsCancel.url({ reservation: userReservation.id }));
        }
    };

    const [reviewData, setReviewData] = useState({ rating: 5, review: '' });
    const submitReview = (e: FormEvent) => {
        e.preventDefault();
        router.post(memberReviewsStore.url({ book: book.id }), reviewData, {
            onSuccess: () => setReviewData({ rating: 5, review: '' })
        });
    };

    const handleDeleteReview = () => {
        if(confirm('Hapus ulasan Anda?')) {
            router.delete(memberReviewsDestroy.url({ review: userReview.id }));
        }
    }

    return (
        <>
            <Head title={book.title} />
            
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900/30 pb-20">
                {/* Header Nav */}
                <div className="bg-background border-b py-4">
                    <div className="container mx-auto px-4">
                        <Link href={katalogIndex.url()} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                            <ArrowLeft className="h-4 w-4" /> Kembali ke Katalog
                        </Link>
                    </div>
                </div>

                <div className="container mx-auto px-4 mt-8">
                    <div className="flex flex-col lg:flex-row gap-10">
                        {/* Sidebar: Cover & CTA */}
                        <div className="w-full lg:w-1/3 xl:w-1/4">
                            <div className="rounded-xl overflow-hidden border border-border bg-card shadow-sm">
                                <div className="aspect-[2/3] w-full bg-muted flex items-center justify-center">
                                    {book.cover_image ? (
                                        <img src={`/storage/${book.cover_image}`} alt={book.title} className="w-full h-full object-cover" />
                                    ) : (
                                        <BookOpen className="h-16 w-16 text-muted-foreground opacity-50" />
                                    )}
                                </div>
                                <div className="p-4">
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-sm font-medium text-muted-foreground">Ketersediaan</span>
                                        {!book.is_active ? (
                                            <span className="inline-flex items-center rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                                Nonaktif
                                            </span>
                                        ) : book.stock > 0 ? (
                                            <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                                Tersedia ({book.stock})
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800 dark:bg-red-900/30 dark:text-red-300">
                                                Sedang Dipinjam Semua
                                            </span>
                                        )}
                                    </div>

                                    {!book.is_active ? (
                                        <p className="text-sm text-muted-foreground text-center py-2">
                                            Buku ini sedang dinonaktifkan oleh perpustakaan dan tidak dapat dipinjam maupun diantre.
                                        </p>
                                    ) : !auth.user ? (
                                        <Link
                                            href={login.url()}
                                            className="w-full inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                                        >
                                            Login untuk Meminjam
                                        </Link>
                                    ) : !canBorrow ? (
                                        <p className="text-sm text-muted-foreground text-center py-2">
                                            Peminjaman &amp; antrean hanya tersedia untuk akun anggota (member). Akun Anda saat ini adalah {auth.user.role}.
                                        </p>
                                    ) : book.is_available ? (
                                        <button
                                            onClick={() => setIsPinjamModalOpen(true)}
                                            className="w-full inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
                                        >
                                            Pinjam Buku Ini
                                        </button>
                                    ) : (
                                        userReservation ? (
                                            <div className="flex flex-col gap-2">
                                                <div className="w-full inline-flex h-10 items-center justify-center rounded-md bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 px-4 py-2 text-sm font-medium">
                                                    Anda antrean ke-#{queuePosition}
                                                </div>
                                                <button
                                                    onClick={handleBatalAntre}
                                                    className="w-full inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-red-600"
                                                >
                                                    Batal Antre
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={handleAntre}
                                                className="w-full inline-flex h-10 items-center justify-center rounded-md bg-slate-800 text-white px-4 py-2 text-sm font-medium shadow transition-colors hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
                                            >
                                                Antre Buku Ini
                                            </button>
                                        )
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Main Content: Details */}
                        <div className="w-full lg:w-2/3 xl:w-3/4">
                            <div className="mb-6">
                                {book.category && (
                                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary border border-primary/20 mb-3">
                                        {book.category.name}
                                    </span>
                                )}
                                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">{book.title}</h1>
                                <p className="text-xl text-muted-foreground font-medium mb-4">{book.author}</p>
                                
                                {(avgRating ?? 0) > 0 && (
                                    <div className="flex items-center gap-2 text-amber-500 font-medium">
                                        <Star className="h-5 w-5 fill-current" />
                                        <span>{avgRating} / 5</span>
                                        <span className="text-sm text-muted-foreground font-normal">({reviews.length} ulasan)</span>
                                    </div>
                                )}
                            </div>

                            <div className="prose dark:prose-invert max-w-none mb-10">
                                <h3>Sinopsis</h3>
                                <p>{book.description || 'Tidak ada deskripsi/sinopsis untuk buku ini.'}</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="rounded-lg border bg-card p-4 flex gap-3">
                                    <Building2 className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                                    <div>
                                        <div className="text-sm font-medium text-muted-foreground">Penerbit</div>
                                        <div className="font-medium">{book.publisher || '-'}</div>
                                        <div className="text-sm text-muted-foreground">{book.year || '-'}</div>
                                    </div>
                                </div>
                                <div className="rounded-lg border bg-card p-4 flex gap-3">
                                    <Hash className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                                    <div>
                                        <div className="text-sm font-medium text-muted-foreground">ISBN</div>
                                        <div className="font-medium">{book.isbn || '-'}</div>
                                    </div>
                                </div>
                                <div className="rounded-lg border bg-card p-4 flex gap-3">
                                    <Layers className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                                    <div>
                                        <div className="text-sm font-medium text-muted-foreground">Halaman</div>
                                        <div className="font-medium">{book.pages ? `${book.pages} hlm` : '-'}</div>
                                    </div>
                                </div>
                                <div className="rounded-lg border bg-card p-4 flex gap-3">
                                    <Languages className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                                    <div>
                                        <div className="text-sm font-medium text-muted-foreground">Bahasa</div>
                                        <div className="font-medium">{book.language || '-'}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Reviews Section */}
                            <div className="mt-12 pt-8 border-t border-border">
                                <h3 className="text-2xl font-bold flex items-center gap-2 mb-6">
                                    <MessageSquare className="h-6 w-6" /> Ulasan Pembaca
                                </h3>
                                
                                {auth.user && auth.user.role === 'member' && !userReview && (
                                    <form onSubmit={submitReview} className="mb-8 p-5 bg-card border rounded-xl shadow-sm">
                                        <h4 className="font-semibold mb-3">Beri ulasan Anda</h4>
                                        <div className="flex items-center gap-2 mb-4">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => setReviewData({...reviewData, rating: star})}
                                                    className="focus:outline-none"
                                                >
                                                    <Star className={`h-6 w-6 ${reviewData.rating >= star ? 'fill-amber-500 text-amber-500' : 'text-slate-300 dark:text-slate-600'}`} />
                                                </button>
                                            ))}
                                        </div>
                                        <textarea
                                            rows={3}
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary mb-3"
                                            placeholder="Bagaimana pendapat Anda tentang buku ini? (Opsional)"
                                            value={reviewData.review}
                                            onChange={(e) => setReviewData({...reviewData, review: e.target.value})}
                                        ></textarea>
                                        <button type="submit" className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90">
                                            Kirim Ulasan
                                        </button>
                                    </form>
                                )}

                                {userReview && (
                                    <div className="mb-8 p-5 bg-primary/5 border border-primary/20 rounded-xl shadow-sm relative">
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-semibold text-primary">Ulasan Anda</h4>
                                            <button onClick={handleDeleteReview} className="text-xs text-red-500 hover:underline">Hapus</button>
                                        </div>
                                        <div className="flex gap-1 mb-2">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star key={star} className={`h-4 w-4 ${userReview.rating >= star ? 'fill-amber-500 text-amber-500' : 'text-slate-300 dark:text-slate-600'}`} />
                                            ))}
                                        </div>
                                        <p className="text-slate-700 dark:text-slate-300 text-sm">{userReview.review || 'Tidak ada ulasan tertulis.'}</p>
                                    </div>
                                )}

                                <div className="space-y-6">
                                    {reviews.filter((r: any) => !userReview || r.id !== userReview.id).length > 0 ? (
                                        reviews.filter((r: any) => !userReview || r.id !== userReview.id).map((r: any) => (
                                            <div key={r.id} className="pb-6 border-b last:border-0 border-border">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                                        <UserCircle className="h-5 w-5 text-slate-500" />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-sm">{r.user?.name || 'Anonim'}</div>
                                                        <div className="flex gap-1 mt-0.5">
                                                            {[1, 2, 3, 4, 5].map((star) => (
                                                                <Star key={star} className={`h-3 w-3 ${r.rating >= star ? 'fill-amber-500 text-amber-500' : 'text-slate-300 dark:text-slate-600'}`} />
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                                {r.review && (
                                                    <p className="text-slate-700 dark:text-slate-300 text-sm mt-2">{r.review}</p>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        !userReview && <div className="text-muted-foreground text-sm py-4">Belum ada ulasan untuk buku ini.</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Related Books */}
                    {relatedBooks.length > 0 && (
                        <div className="mt-20 pt-10 border-t">
                            <h2 className="text-2xl font-bold tracking-tight mb-6">Buku Terkait</h2>
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                                {relatedBooks.map((b) => (
                                    <BookCard key={b.id} book={b} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Pinjam */}
            {isPinjamModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-xl bg-background p-6 shadow-lg">
                        <h2 className="text-xl font-bold mb-4">Konfirmasi Peminjaman</h2>
                        <div className="mb-6 rounded-lg border p-4 bg-muted/50">
                            <h3 className="font-medium">{book.title}</h3>
                            <p className="text-sm text-muted-foreground mt-1">Lama peminjaman standar adalah 7 hari.</p>
                        </div>
                        
                        <form onSubmit={submitPinjam}>
                            <div className="mb-6">
                                <label htmlFor="notes" className="block text-sm font-medium mb-2">Catatan (Opsional)</label>
                                <textarea
                                    id="notes"
                                    rows={3}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="Ada catatan khusus untuk petugas?"
                                    value={data.notes}
                                    onChange={e => setData('notes', e.target.value)}
                                ></textarea>
                            </div>
                            
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsPinjamModalOpen(false)}
                                    className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 disabled:opacity-50"
                                >
                                    {processing ? 'Memproses...' : 'Ajukan Peminjaman'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
