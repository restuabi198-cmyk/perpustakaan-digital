import { BookOpen } from 'lucide-react';

export default function AppLogo() {
    return (
        <div className="flex items-center gap-3 group">
            {/* Icon Box */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/30 transition-colors group-hover:bg-blue-700">
                <BookOpen className="h-5 w-5" />
            </div>

            {/* Text (hidden saat sidebar collapsed) */}
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-bold text-gray-900 dark:text-white">
                    Perpustakaan
                </span>
                <span className="truncate text-xs text-blue-600 dark:text-blue-400 font-medium">
                    Digital
                </span>
            </div>
        </div>
    );
}