interface LoanBadgeProps {
    status: 'pending' | 'approved' | 'returned' | 'rejected' | 'overdue' | string;
}

const statusConfig: Record<string, { label: string; dot: string; badge: string }> = {
    pending:  { label: 'Menunggu',    dot: 'bg-yellow-400', badge: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-700' },
    approved: { label: 'Dipinjam',    dot: 'bg-blue-400',   badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-700' },
    returned: { label: 'Dikembalikan',dot: 'bg-green-400',  badge: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border border-green-200 dark:border-green-700' },
    rejected: { label: 'Ditolak',     dot: 'bg-red-400',    badge: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-700' },
    overdue:  { label: 'Terlambat',   dot: 'bg-rose-600',   badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 border border-rose-200 dark:border-rose-700 animate-pulse' },
};

export default function LoanBadge({ status }: LoanBadgeProps) {
    const config = statusConfig[status] ?? {
        label: status, dot: 'bg-gray-400',
        badge: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600',
    };

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${config.badge}`}>
            <span className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${config.dot}`} />
            {config.label}
        </span>
    );
}