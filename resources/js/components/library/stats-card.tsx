import { ReactNode } from 'react';

interface StatsCardProps {
    title: string;
    value: number | string;
    icon: ReactNode;
    description?: string;
    trend?: { value: number; label: string };
    color?: 'blue' | 'green' | 'yellow' | 'purple' | 'red' | 'gray';
}

const colorMap = {
    blue:   { bg: 'bg-blue-50 dark:bg-blue-900/20',   text: 'text-blue-600 dark:text-blue-400' },
    green:  { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-600 dark:text-green-400' },
    yellow: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', text: 'text-yellow-600 dark:text-yellow-400' },
    purple: { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400' },
    red:    { bg: 'bg-red-50 dark:bg-red-900/20',     text: 'text-red-600 dark:text-red-400' },
    gray:   { bg: 'bg-gray-50 dark:bg-gray-800',      text: 'text-gray-600 dark:text-gray-400' },
};

export default function StatsCard({ title, value, icon, description, color = 'blue' }: StatsCardProps) {
    const c = colorMap[color];

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${c.bg}`}>
                    <div className={c.text}>{icon}</div>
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