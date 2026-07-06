import { Link } from '@inertiajs/react';
import { ChevronRight, Home } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

interface BreadcrumbsProps {
    breadcrumbs: BreadcrumbItem[];
}

export function Breadcrumbs({ breadcrumbs }: BreadcrumbsProps) {
    if (!breadcrumbs.length) return null;

    return (
        <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
                <li>
                    <Link
                        href="/"
                        className="flex items-center gap-1 hover:text-foreground transition-colors"
                        aria-label="Beranda"
                    >
                        <Home className="h-3.5 w-3.5" />
                    </Link>
                </li>

                {breadcrumbs.map((item, index) => {
                    const isLast = index === breadcrumbs.length - 1;
                    return (
                        <li key={item.href} className="flex items-center gap-1">
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                            {isLast ? (
                                <span
                                    className="font-medium text-foreground"
                                    aria-current="page"
                                >
                                    {item.title}
                                </span>
                            ) : (
                                <Link
                                    href={item.href}
                                    className="hover:text-foreground transition-colors"
                                >
                                    {item.title}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

export default Breadcrumbs;