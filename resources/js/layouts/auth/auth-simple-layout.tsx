import { Link } from '@inertiajs/react';
import { BookOpen } from 'lucide-react';
import type { PropsWithChildren } from 'react';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: PropsWithChildren<{ title?: string; description?: string }>) {
    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-white dark:bg-gray-950">

            {/* ── Left Panel (branding) ── */}
            <div className="hidden lg:flex flex-col justify-between bg-blue-600 p-12 text-white relative overflow-hidden">
                {/* Background pattern */}
                <div className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    }}
                />

                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 relative z-10">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
                        <BookOpen className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-xl font-bold">Perpustakaan Digital</span>
                </Link>

                {/* Quote */}
                <div className="relative z-10 space-y-4">
                    <blockquote className="text-2xl font-semibold leading-relaxed text-white/95">
                        "Membaca adalah jendela dunia. Setiap halaman adalah petualangan baru yang menunggu untuk dijelajahi."
                    </blockquote>
                    <div className="flex items-center gap-3">
                        <div className="h-px w-8 bg-white/40" />
                        <p className="text-sm text-white/70">Perpustakaan Digital — Sistem Manajemen Terpadu</p>
                    </div>
                </div>

                {/* Stats row */}
                <div className="relative z-10 grid grid-cols-3 gap-6 pt-4 border-t border-white/20">
                    {[
                        { label: 'Koleksi Buku', value: '24.810+' },
                        { label: 'Anggota Aktif', value: '3.420+' },
                        { label: 'Peminjaman', value: '892/bulan' },
                    ].map(stat => (
                        <div key={stat.label}>
                            <p className="text-2xl font-bold">{stat.value}</p>
                            <p className="text-xs text-white/60 mt-0.5">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Right Panel (form) ── */}
            <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">

                {/* Mobile logo */}
                <div className="lg:hidden mb-8">
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                            <BookOpen className="h-5 w-5" />
                        </div>
                        <span className="font-bold text-gray-900 dark:text-white">Perpustakaan Digital</span>
                    </Link>
                </div>

                <div className="w-full max-w-md mx-auto">
                    {(title || description) && (
                        <div className="mb-8">
                            {title && (
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {title}
                                </h1>
                            )}
                            {description && (
                                <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                                    {description}
                                </p>
                            )}
                        </div>
                    )}

                    {children}
                </div>

                {/* Footer */}
                <p className="mt-12 text-center text-xs text-gray-400 dark:text-gray-600">
                    © {new Date().getFullYear()} Perpustakaan Digital. Hak cipta dilindungi.
                </p>
            </div>
        </div>
    );
}