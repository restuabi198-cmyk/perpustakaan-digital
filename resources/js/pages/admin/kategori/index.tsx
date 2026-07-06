import { Head, useForm } from '@inertiajs/react';
import { index as adminKategoriIndex, store as adminKategoriStore, update as adminKategoriUpdate, destroy as adminKategoriDestroy } from '@/routes/admin/kategori';
import { Plus, Search, Edit, Trash2, Tag, BookOpen } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    icon: string | null;
    color: string | null;
    is_active: boolean;
    books_count: number;
}

interface CategoryForm {
    id?: number;
    name: string;
    description: string;
    icon: string;
    color: string;
    is_active: boolean;
}

const COLOR_CLASSES: Record<string, { bg: string; text: string }> = {
    'ph-blue': { bg: 'bg-blue-100 dark:bg-blue-950/40', text: 'text-blue-800 dark:text-blue-300' },
    'ph-teal': { bg: 'bg-teal-100 dark:bg-teal-950/40', text: 'text-teal-800 dark:text-teal-300' },
    'ph-purple': { bg: 'bg-purple-100 dark:bg-purple-950/40', text: 'text-purple-800 dark:text-purple-300' },
    'ph-amber': { bg: 'bg-amber-100 dark:bg-amber-950/40', text: 'text-amber-900 dark:text-amber-300' },
    'ph-coral': { bg: 'bg-rose-100 dark:bg-rose-950/40', text: 'text-rose-800 dark:text-rose-300' },
    'ph-green': { bg: 'bg-emerald-100 dark:bg-emerald-950/40', text: 'text-emerald-800 dark:text-emerald-300' },
    'ph-pink': { bg: 'bg-pink-100 dark:bg-pink-950/40', text: 'text-pink-800 dark:text-pink-300' },
};

function getColorClass(name: string): string {
    const colors = ['ph-blue', 'ph-teal', 'ph-purple', 'ph-amber', 'ph-coral', 'ph-green', 'ph-pink'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
}

const getCategoryColor = (name: string) => {
    const colorKey = getColorClass(name);
    return COLOR_CLASSES[colorKey];
};

const getInitials = (name: string): string => {
    const cleanName = name.replace(/[^a-zA-Z0-9\s]/g, '').trim();
    const parts = cleanName.split(/\s+/);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
};

export default function KategoriIndex({ categories, filters }: { categories: any; filters: any }) {
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    const searchForm = useForm({ search: filters.search || '' });

    const { data, setData, post, put, delete: destroy, processing, errors, reset } = useForm<CategoryForm>({
        name: '',
        description: '',
        icon: '',
        color: '',
        is_active: true,
    });

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        searchForm.get(adminKategoriIndex.url());
    };

    const openCreate = () => {
        reset();
        setData('icon', '');
        setData('color', '');
        setData('is_active', true);
        setEditingCategory(null);
        setShowModal(true);
    };

    const openEdit = (cat: Category) => {
        setEditingCategory(cat);
        setData({
            name: cat.name,
            description: cat.description || '',
            icon: cat.icon || '',
            color: cat.color || '',
            is_active: cat.is_active,
        });
        setShowModal(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editingCategory) {
            put(adminKategoriUpdate.url({ kategori: editingCategory.id }), {
                onSuccess: () => setShowModal(false),
            });
        } else {
            post(adminKategoriStore.url(), {
                onSuccess: () => setShowModal(false),
            });
        }
    };

    const handleDelete = (cat: Category) => {
        if (cat.books_count > 0) {
            alert(`Kategori "${cat.name}" tidak dapat dihapus karena memiliki ${cat.books_count} buku.`);
            return;
        }
        if (confirm(`Hapus kategori "${cat.name}"?`)) {
            destroy(adminKategoriDestroy.url({ kategori: cat.id }));
        }
    };

    return (
        <>
            <Head title="Manajemen Kategori" />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Manajemen Kategori</h1>
                        <p className="text-muted-foreground mt-1">Kelola kategori buku perpustakaan.</p>
                    </div>
                    <button
                        onClick={openCreate}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Kategori
                    </button>
                </div>

                <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                    {/* Search Bar */}
                    <div className="p-4 border-b bg-muted/20">
                        <form onSubmit={handleSearch} className="flex gap-2 max-w-sm">
                            <div className="relative flex-1">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="Cari kategori..."
                                    className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    value={searchForm.data.search}
                                    onChange={e => searchForm.setData('search', e.target.value)}
                                />
                            </div>
                            <button type="submit" className="inline-flex h-9 items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground shadow-sm hover:bg-secondary/80">
                                Cari
                            </button>
                        </form>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-muted/50 text-muted-foreground border-b">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Kategori</th>
                                    <th className="px-6 py-3 font-medium">Deskripsi</th>
                                    <th className="px-6 py-3 font-medium text-center">Jumlah Buku</th>
                                    <th className="px-6 py-3 font-medium text-center">Status</th>
                                    <th className="px-6 py-3 font-medium text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {categories.data.length > 0 ? (
                                    categories.data.map((cat: Category, index: number) => {
                                        const colors = getCategoryColor(cat.name);
                                        const initials = getInitials(cat.name);
                                        return (
                                            <tr key={cat.id} className="hover:bg-muted/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className={`h-[36px] w-[36px] rounded-[8px] flex items-center justify-center text-sm font-semibold flex-shrink-0 ${colors.bg} ${colors.text}`}
                                                            aria-hidden="true"
                                                        >
                                                            {initials}
                                                        </div>
                                                        <div>
                                                            <div className="font-medium">{cat.name}</div>
                                                            <div className="text-xs text-muted-foreground">{cat.slug}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-muted-foreground max-w-xs">
                                                    <span className="line-clamp-2">{cat.description || '-'}</span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="inline-flex items-center gap-1 text-sm">
                                                        <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                                                        {cat.books_count}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    {cat.is_active ? (
                                                        <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-900/30 dark:text-green-300">Aktif</span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-300">Inaktif</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => openEdit(cat)}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-input bg-background text-muted-foreground shadow-sm transition-colors hover:border-blue-500/50 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/30 dark:hover:text-blue-400"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                            <span className="sr-only">Edit</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(cat)}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-input bg-background text-muted-foreground shadow-sm transition-colors hover:border-red-500/50 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                            <span className="sr-only">Hapus</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                <Tag className="h-8 w-8 opacity-40" />
                                                <p>Tidak ada kategori yang ditemukan.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {categories.links && categories.links.length > 3 && (
                        <div className="border-t p-4 flex justify-end bg-muted/20">
                            <div className="flex gap-1">
                                {categories.links.map((link: any, i: number) => (
                                    <a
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

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
                    <div className="relative w-full max-w-md rounded-xl border bg-card shadow-xl">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <h2 className="text-lg font-semibold">
                                {editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="text-sm font-medium mb-1.5 block">
                                    Nama Kategori <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Teknologi & Komputer"
                                    className={`flex h-10 w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 ${errors.name ? 'border-destructive focus:ring-destructive' : 'border-input bg-background focus:border-primary focus:ring-primary'}`}
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    autoFocus
                                />
                                {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1.5 block">Deskripsi</label>
                                <textarea
                                    rows={3}
                                    placeholder="Deskripsi singkat kategori..."
                                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:border-primary focus:ring-primary resize-none"
                                    value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                />
                            </div>

                            {data.name && (
                                <div>
                                    <label className="text-sm font-medium mb-1.5 block">Preview Ikon Placeholder</label>
                                    <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/20">
                                        <div
                                            className={`h-[36px] w-[36px] rounded-[8px] flex items-center justify-center text-sm font-semibold flex-shrink-0 ${
                                                getCategoryColor(data.name).bg
                                            } ${
                                                getCategoryColor(data.name).text
                                            }`}
                                            aria-hidden="true"
                                        >
                                            {getInitials(data.name)}
                                        </div>
                                        <div>
                                            <div className="font-medium text-sm">{data.name}</div>
                                            <div className="text-xs text-muted-foreground">Inisial: "{getInitials(data.name)}"</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {editingCategory && (
                                <div>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <div
                                            onClick={() => setData('is_active', !data.is_active)}
                                            className={`relative w-11 h-6 rounded-full transition-colors ${data.is_active ? 'bg-primary' : 'bg-input'}`}
                                        >
                                            <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${data.is_active ? 'translate-x-5' : 'translate-x-0'}`} />
                                        </div>
                                        <span className="text-sm font-medium">{data.is_active ? 'Aktif' : 'Tidak Aktif'}</span>
                                    </label>
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                >
                                    {processing ? 'Menyimpan...' : (editingCategory ? 'Simpan Perubahan' : 'Tambah Kategori')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
