import { Link } from '@inertiajs/react';
import { BookOpen, Star } from 'lucide-react';
import LoanBadge from './loan-badge';

interface BookCardProps {
    book: {
        id: number;
        title: string;
        author: string;
        isbn?: string;
        year?: string;
        stock: number;
        cover_image?: string;
        category?: { name: string };
        loan_status?: string;
    };
    showLoanStatus?: boolean;
    onBorrow?: () => void;
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
    'Teknologi':        { bg: '#1E3A5F', text: '#DBEAFE' },
    'Sains':            { bg: '#14532D', text: '#DCFCE7' },
    'Bisnis':           { bg: '#78350F', text: '#FEF3C7' },
    'Sastra':           { bg: '#2E1065', text: '#EDE9FE' },
    'Psikologi':        { bg: '#134E4A', text: '#CCFBF1' },
    'Hukum':            { bg: '#1E293B', text: '#E2E8F0' },
    'Kesehatan':        { bg: '#0C4A6E', text: '#E0F2FE' },
};

export default function BookCard({ book, showLoanStatus = false, onBorrow }: BookCardProps) {
    const catColor = book.category?.name && CATEGORY_COLORS[book.category.name]
        ? CATEGORY_COLORS[book.category.name]
        : { bg: '#374151', text: '#E5E7EB' };

    const isAvailable = book.stock > 0;

    return (
        <div className="group flex flex-col rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
            {/* Cover */}
            <Link href={`/katalog/${book.id}`} className="relative block h-44 overflow-hidden">
                {book.cover_image ? (
                    <img
                        src={`/storage/${book.cover_image}`}
                        alt={book.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="flex h-full w-full flex-col justify-end p-4 relative" style={{ backgroundColor: catColor.bg }}>
                        <div className="absolute inset-y-0 right-0 w-3 bg-black/15" />
                        <BookOpen className="h-8 w-8 mb-2 opacity-30" style={{ color: catColor.text }} />
                        <div className="text-[10px] font-bold uppercase tracking-widest truncate opacity-75" style={{ color: catColor.text }}>
                            {book.category?.name || 'Umum'}
                        </div>
                    </div>
                )}

                {/* Stock badge */}
                {!isAvailable && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white">
                            Tidak Tersedia
                        </span>
                    </div>
                )}
            </Link>

            {/* Info */}
            <div className="flex flex-1 flex-col gap-2 p-4">
                {/* Category */}
                {book.category?.name && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                        {book.category.name}
                    </span>
                )}

                {/* Title */}
                <Link href={`/katalog/${book.id}`}>
                    <h3 className="text-sm font-semibold leading-snug text-gray-900 dark:text-white line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        {book.title}
                    </h3>
                </Link>

                {/* Author */}
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{book.author}</p>

                {/* Spacer */}
                <div className="flex-1" />

                {/* Footer */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
                    {showLoanStatus && book.loan_status ? (
                        <LoanBadge status={book.loan_status} />
                    ) : (
                        <span className={`text-xs font-semibold ${isAvailable ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                            {isAvailable ? `${book.stock} tersedia` : 'Habis'}
                        </span>
                    )}

                    {onBorrow && isAvailable ? (
                        <button onClick={onBorrow}
                            className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700 transition-colors">
                            Pinjam
                        </button>
                    ) : (
                        <Link href={`/katalog/${book.id}`}
                            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                            Detail →
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}