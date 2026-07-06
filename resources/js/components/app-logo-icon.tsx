import { BookOpen } from 'lucide-react';

export default function AppLogoIcon({ className }: { className?: string }) {
    return (
        <div
            className={`flex items-center justify-center rounded-xl bg-blue-600 text-white ${className ?? 'h-9 w-9'}`}
        >
            <BookOpen className="h-5 w-5" />
        </div>
    );
}