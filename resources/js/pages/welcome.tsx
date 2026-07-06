import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';
import { index as katalogIndex } from '@/routes/katalog';
import {
    BookOpen, Search, ArrowRight, Library, Users, Clock,
    Shield, FileText, Moon, Bell, Scan, BarChart3, Star,
    BookMarked, ChevronRight, CheckCircle2, Globe, Zap
} from 'lucide-react';

const CATEGORY_COVERS: Record<string, { bg: string; text: string }> = {
    'Teknologi':        { bg: '#1E3A5F', text: '#DBEAFE' },
    'Sains':            { bg: '#14532D', text: '#DCFCE7' },
    'Bisnis':           { bg: '#78350F', text: '#FEF3C7' },
    'Sejarah':          { bg: '#44260A', text: '#FEF3C7' },
    'Sastra':           { bg: '#2E1065', text: '#EDE9FE' },
    'Psikologi':        { bg: '#134E4A', text: '#CCFBF1' },
    'Hukum':            { bg: '#1E293B', text: '#E2E8F0' },
    'Seni & Budaya':    { bg: '#4C0519', text: '#FFE4E6' },
    'Agama & Filsafat': { bg: '#713F12', text: '#FEF9C3' },
    'Kesehatan':        { bg: '#0C4A6E', text: '#E0F2FE' },
};

const FEATURES = [
    { icon: Search, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30', title: 'Pencarian Cerdas', desc: 'Temukan buku berdasarkan judul, penulis, ISBN, atau topik secara instan dengan filter canggih.' },
    { icon: BarChart3, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30', title: 'Analitik Mendalam', desc: 'Dashboard real-time dengan grafik tren peminjaman, laporan, dan ekspor data.' },
    { icon: Scan, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30', title: 'Scan Barcode', desc: 'Pustakawan memproses peminjaman dan pengembalian dalam hitungan detik.' },
    { icon: Bell, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30', title: 'Notifikasi Otomatis', desc: 'Pengingat jatuh tempo H-3 via in-app dan email agar tidak pernah terlambat.' },
    { icon: FileText, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-900/30', title: 'Baca Digital', desc: 'Akses langsung format PDF dan ePub dari browser tanpa perlu aplikasi tambahan.' },
    { icon: Moon, color: 'text-violet-600 bg-violet-50 dark:bg-violet-900/30', title: 'Dark Mode & Aksesibel', desc: 'Tampilan gelap otomatis, kontras WCAG AA, dan dukungan screen reader.' },
];

const TESTIMONIALS = [
    { stars: 5, text: 'Sistem peminjaman luar biasa cepat. Cukup pesan dari katalog online dan ambil bukunya tanpa antre panjang.', name: 'Ahmad Ridwan', role: 'Mahasiswa Teknik', initials: 'AR', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
    { stars: 5, text: 'Mengelola ratusan transaksi harian menjadi sangat mudah berkat antrian real-time dan pencarian cerdas.', name: 'Siti Rahayu', role: 'Pustakawan', initials: 'SR', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200' },
    { stars: 4, text: 'Laporan analitik mempermudah evaluasi bulanan untuk menentukan buku terpopuler di kalangan pembaca.', name: 'Dr. Budi Wicaksono', role: 'Kepala Pustaka', initials: 'BW', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200' },
];

export default function Welcome({ recentBooks = [], stats = {} }: { recentBooks?: any[]; stats?: any }) {
    const { auth } = usePage<any>().props;

    const getBookStyle = (categoryName?: string) =>
        categoryName && CATEGORY_COVERS[categoryName]
            ? CATEGORY_COVERS[categoryName]
            : { bg: '#1E3A5F', text: '#DBEAFE' };

    const totalBooks = stats?.total_books?.toLocaleString('id-ID') ?? '24.810';
    const totalMembers = stats?.total_members?.toLocaleString('id-ID') ?? '3.420';
    const totalLoans = stats?.total_loans?.toLocaleString('id-ID') ?? '892';
    const totalCategories = stats?.total_categories?.toLocaleString('id-ID') ?? '10';

    return (
        <>
            <Head title="Perpustakaan Digital — Temukan, Pinjam, Baca" />

            <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">

                {/* ===== NAVBAR ===== */}
                <header className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-950/95 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2.5 group">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm group-hover:bg-blue-700 transition-colors">
                                <BookOpen className="h-5 w-5" />
                            </div>
                            <span className="text-base font-bold text-gray-900 dark:text-white">
                                Perpustakaan<span className="text-blue-600"> Digital</span>
                            </span>
                        </Link>

                        {/* Nav Links */}
                        <nav className="hidden md:flex items-center gap-1">
                            {[
                                { label: 'Koleksi', href: katalogIndex.url() },
                                { label: 'Fitur', href: '#fitur' },
                                { label: 'Tentang', href: '#tentang' },
                            ].map(item => (
                                <a key={item.label} href={item.href}
                                    className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                                    {item.label}
                                </a>
                            ))}
                        </nav>

                        {/* Auth Buttons */}
                        <div className="flex items-center gap-2">
                            {auth.user ? (
                                <Link href={dashboard()}
                                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors">
                                    Dashboard
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </Link>
                            ) : (
                                <>
                                    <Link href={login()}
                                        className="hidden sm:inline-flex h-9 items-center rounded-lg border border-gray-300 dark:border-gray-700 px-4 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                        Masuk
                                    </Link>
                                    <Link href={register()}
                                        className="inline-flex h-9 items-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors">
                                        Daftar Gratis
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* ===== HERO ===== */}
                <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/80 to-white dark:from-blue-950/30 dark:to-gray-950 py-20 lg:py-28">
                    {/* Background decoration */}
                    <div className="absolute inset-0 pointer-events-none overflow-hidden">
                        <div className="absolute -top-24 right-0 h-[500px] w-[500px] rounded-full bg-blue-100/60 dark:bg-blue-900/20 blur-[100px]" />
                        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-indigo-100/40 dark:bg-indigo-900/10 blur-[80px]" />
                    </div>

                    <div className="relative mx-auto max-w-4xl px-4 sm:px-6 text-center">
                        {/* Badge */}
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950 px-4 py-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                            <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                                Perpustakaan Digital — Platform Modern
                            </span>
                        </div>

                        {/* Heading */}
                        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl lg:text-6xl">
                            Ribuan buku ada di{' '}
                            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                ujung jari Anda
                            </span>
                        </h1>

                        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                            Temukan, pinjam, dan nikmati koleksi buku fisik maupun digital kapan saja dan di mana saja. Pengalaman perpustakaan yang modern dan mudah digunakan.
                        </p>

                        {/* CTA Buttons */}
                        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link href={katalogIndex()}
                                className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 text-base font-semibold text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:-translate-y-0.5 transition-all">
                                <Search className="h-5 w-5" />
                                Jelajahi Koleksi
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            {!auth.user && (
                                <Link href={register()}
                                    className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-8 text-base font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                    Daftar — Gratis
                                </Link>
                            )}
                        </div>

                        {/* Trust signals */}
                        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                            {[
                                { icon: CheckCircle2, label: 'Gratis selamanya' },
                                { icon: Globe, label: 'Akses 24/7' },
                                { icon: Zap, label: 'Proses cepat' },
                            ].map(item => (
                                <div key={item.label} className="flex items-center gap-1.5">
                                    <item.icon className="h-4 w-4 text-green-500" />
                                    <span>{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ===== STATS BAR ===== */}
                <section className="border-y border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 py-10">
                    <div className="mx-auto max-w-5xl px-4 sm:px-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                            {[
                                { value: totalBooks, label: 'Judul buku & e-journal' },
                                { value: totalMembers, label: 'Anggota aktif' },
                                { value: totalLoans, label: 'Peminjaman aktif' },
                                { value: totalCategories, label: 'Kategori koleksi' },
                            ].map(stat => (
                                <div key={stat.label} className="flex flex-col items-center">
                                    <div className="text-3xl font-bold text-gray-900 dark:text-white tabular-nums">
                                        {stat.value}
                                    </div>
                                    <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ===== ROLE CARDS ===== */}
                <section className="py-20 bg-white dark:bg-gray-950">
                    <div className="mx-auto max-w-5xl px-4 sm:px-6">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Masuk Sesuai Peran Anda</h2>
                            <p className="mt-3 text-gray-500 dark:text-gray-400">
                                Tiga peran berbeda dengan akses dan fitur yang disesuaikan.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                            {/* Admin */}
                            <div className="group relative flex flex-col rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm hover:shadow-lg hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-200 hover:-translate-y-1">
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400">
                                        <Shield className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <span className="inline-block rounded-full bg-indigo-100 dark:bg-indigo-900/50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                                            ADMIN
                                        </span>
                                        <h3 className="mt-0.5 font-semibold text-gray-900 dark:text-white">Kepala Perpustakaan</h3>
                                    </div>
                                </div>
                                <ul className="mb-6 space-y-2.5 flex-1">
                                    {['Dashboard & Analitik Real-time', 'Kelola Pengguna & Role', 'Konfigurasi Sistem', 'Laporan & Ekspor Data'].map(f => (
                                        <li key={f} className="flex items-center gap-2.5 text-sm text-gray-600 dark:text-gray-400">
                                            <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-indigo-500" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                <Link href={`${login.url()}?role=admin`}
                                    className="mt-auto inline-flex w-full h-10 items-center justify-center rounded-lg bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors">
                                    Masuk sebagai Admin
                                </Link>
                            </div>

                            {/* Operator */}
                            <div className="group relative flex flex-col rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm hover:shadow-lg hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 hover:-translate-y-1">
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400">
                                        <Library className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <span className="inline-block rounded-full bg-emerald-100 dark:bg-emerald-900/50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                            PUSTAKAWAN
                                        </span>
                                        <h3 className="mt-0.5 font-semibold text-gray-900 dark:text-white">Staf Layanan</h3>
                                    </div>
                                </div>
                                <ul className="mb-6 space-y-2.5 flex-1">
                                    {['Antrian Peminjaman Real-time', 'Scan Barcode Buku', 'Pengembalian & Denda', 'Kelola Stok Koleksi'].map(f => (
                                        <li key={f} className="flex items-center gap-2.5 text-sm text-gray-600 dark:text-gray-400">
                                            <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-500" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                <Link href={`${login.url()}?role=operator`}
                                    className="mt-auto inline-flex w-full h-10 items-center justify-center rounded-lg bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors">
                                    Masuk sebagai Pustakawan
                                </Link>
                            </div>

                            {/* Member — Featured */}
                            <div className="group relative flex flex-col rounded-2xl border-2 border-blue-500 dark:border-blue-600 bg-blue-600 p-6 shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200 hover:-translate-y-1">
                                {/* Popular badge */}
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                    <span className="inline-block rounded-full bg-amber-400 px-3 py-0.5 text-xs font-bold text-amber-900 shadow-sm">
                                        ✦ TERPOPULER
                                    </span>
                                </div>
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-white">
                                        <Users className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold text-white">
                                            ANGGOTA
                                        </span>
                                        <h3 className="mt-0.5 font-semibold text-white">Pembaca & Mahasiswa</h3>
                                    </div>
                                </div>
                                <ul className="mb-6 space-y-2.5 flex-1">
                                    {['Akses Katalog 24K+ Buku', 'Pinjam Online dalam Menit', 'Baca File Digital (PDF/ePub)', 'Kelola Riwayat Peminjaman'].map(f => (
                                        <li key={f} className="flex items-center gap-2.5 text-sm text-blue-100">
                                            <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-white" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                <Link href={register()}
                                    className="mt-auto inline-flex w-full h-10 items-center justify-center rounded-lg bg-white text-sm font-semibold text-blue-700 hover:bg-blue-50 transition-colors">
                                    Daftar Gratis Sekarang
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ===== KOLEKSI PILIHAN ===== */}
                {recentBooks && recentBooks.length > 0 && (
                    <section className="py-20 bg-gray-50 dark:bg-gray-900 border-y border-gray-200 dark:border-gray-800">
                        <div className="mx-auto max-w-5xl px-4 sm:px-6">
                            <div className="mb-10 flex items-end justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Koleksi Pilihan Terpopuler</h2>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        Buku terbaik pilihan pustakawan kami untuk Anda.
                                    </p>
                                </div>
                                <Link href={katalogIndex()}
                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                                    Lihat Semua
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                                {recentBooks.map(book => {
                                    const colors = getBookStyle(book.category?.name);
                                    return (
                                        <Link key={book.id} href={`/katalog/${book.id}`}
                                            className="group block rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-2.5 hover:shadow-md hover:-translate-y-1 transition-all duration-200">
                                            <div className="relative h-28 w-full rounded-lg overflow-hidden"
                                                style={{ backgroundColor: colors.bg }}>
                                                <div className="absolute inset-y-0 right-0 w-2.5 bg-black/15" />
                                                <div className="absolute bottom-0 left-0 right-2.5 p-2.5">
                                                    <BookMarked className="mb-1 h-4 w-4 opacity-40" style={{ color: colors.text }} />
                                                    <div className="text-[9px] font-bold uppercase tracking-wider truncate" style={{ color: colors.text }}>
                                                        {book.category?.name || 'Umum'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mt-2.5 px-0.5">
                                                <h3 className="text-xs font-semibold leading-tight text-gray-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                    {book.title}
                                                </h3>
                                                <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400 truncate">
                                                    {book.author}
                                                </p>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                )}

                {/* ===== FITUR UNGGULAN ===== */}
                <section id="fitur" className="py-20 bg-white dark:bg-gray-950">
                    <div className="mx-auto max-w-5xl px-4 sm:px-6">
                        <div className="text-center mb-14">
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Fitur Unggulan Sistem</h2>
                            <p className="mt-3 text-gray-500 dark:text-gray-400">
                                Teknologi terbaik untuk kenyamanan membaca dan pengelolaan perpustakaan Anda.
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {FEATURES.map(feat => (
                                <div key={feat.title}
                                    className="group flex flex-col gap-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-700 transition-all duration-200">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${feat.color}`}>
                                        <feat.icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 dark:text-white">{feat.title}</h3>
                                        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{feat.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ===== TESTIMONIAL ===== */}
                <section className="py-20 bg-gray-50 dark:bg-gray-900 border-y border-gray-200 dark:border-gray-800">
                    <div className="mx-auto max-w-5xl px-4 sm:px-6">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Apa Kata Mereka?</h2>
                            <p className="mt-3 text-gray-500 dark:text-gray-400">
                                Testimoni langsung dari para pembaca dan pengelola pustaka kami.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                            {TESTIMONIALS.map(testi => (
                                <div key={testi.name}
                                    className="flex flex-col rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
                                    {/* Stars */}
                                    <div className="flex gap-0.5 mb-4">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i}
                                                className={`h-4 w-4 ${i < testi.stars ? 'fill-amber-400 text-amber-400' : 'text-gray-200 dark:text-gray-700'}`}
                                            />
                                        ))}
                                    </div>
                                    <p className="flex-1 text-sm text-gray-600 dark:text-gray-400 leading-relaxed italic">
                                        "{testi.text}"
                                    </p>
                                    <div className="mt-5 flex items-center gap-3">
                                        <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${testi.color}`}>
                                            {testi.initials}
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold text-gray-900 dark:text-white">{testi.name}</div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">{testi.role}</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ===== CTA FINAL ===== */}
                <section className="py-24 bg-gradient-to-br from-blue-600 to-indigo-700">
                    <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
                        <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
                            Siap mulai menjelajah?
                        </h2>
                        <p className="mt-4 text-lg text-blue-100">
                            Bergabung dengan {totalMembers}+ anggota aktif. Daftar gratis dalam waktu kurang dari satu menit.
                        </p>
                        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link href={register()}
                                className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white px-8 text-base font-bold text-blue-700 shadow-lg hover:bg-blue-50 transition-colors">
                                Daftar Sekarang — Gratis
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link href={login()}
                                className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl border-2 border-white/30 px-8 text-base font-semibold text-white hover:bg-white/10 transition-colors">
                                Sudah punya akun? Masuk
                            </Link>
                        </div>
                        <p className="mt-6 text-xs text-blue-200">
                            Dengan mendaftar, Anda menyetujui Ketentuan Layanan dan Kebijakan Privasi Perpustakaan Digital.
                        </p>
                    </div>
                </section>

                {/* ===== FOOTER ===== */}
                <footer id="tentang" className="bg-gray-900 py-14 text-sm">
                    <div className="mx-auto max-w-5xl px-4 sm:px-6">
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
                            <div className="col-span-2">
                                <div className="flex items-center gap-2.5 mb-4">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                                        <BookOpen className="h-4 w-4" />
                                    </div>
                                    <span className="font-bold text-white">Perpustakaan Digital</span>
                                </div>
                                <p className="text-gray-400 leading-relaxed max-w-xs">
                                    Sistem perpustakaan digital modern yang menghubungkan pembaca dengan pengetahuan tanpa batas.
                                </p>
                            </div>

                            {[
                                { title: 'Jelajahi', links: [{ label: 'Katalog', href: katalogIndex.url() }, { label: 'E-Journal', href: '#' }, { label: 'Audiobook', href: '#' }] },
                                { title: 'Akun', links: [{ label: 'Daftar', href: register.url() }, { label: 'Masuk', href: login.url() }, { label: 'Dashboard', href: dashboard.url() }] },
                                { title: 'Informasi', links: [{ label: 'Tentang Kami', href: '#' }, { label: 'Panduan', href: '#' }, { label: 'Kontak', href: '#' }] },
                            ].map(col => (
                                <div key={col.title}>
                                    <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-gray-500">{col.title}</h4>
                                    <ul className="space-y-2">
                                        {col.links.map(link => (
                                            <li key={link.label}>
                                                <a href={link.href} className="text-gray-400 hover:text-white transition-colors">
                                                    {link.label}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <p className="text-xs text-gray-500">
                                © {new Date().getFullYear()} Perpustakaan Digital. Seluruh hak cipta dilindungi.
                            </p>
                            <div className="flex items-center gap-2">
                                {['WCAG 2.1 AA', 'v1.0.0', 'Open Source'].map(tag => (
                                    <span key={tag} className="rounded-md border border-gray-700 bg-gray-800 px-2.5 py-1 text-xs text-gray-400">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}