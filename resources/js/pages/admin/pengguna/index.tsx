import { Head, useForm, usePage } from '@inertiajs/react';
import { index as adminPenggunaIndex, store as adminPenggunaStore, update as adminPenggunaUpdate, destroy as adminPenggunaDestroy } from '@/routes/admin/pengguna';
import { Plus, Search, Edit, Trash2, Users, ShieldCheck, Shield, User } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface AppUser {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'petugas' | 'member';
    member_id: string | null;
    phone: string | null;
    address: string | null;
    created_at: string;
}

const ROLE_LABELS: Record<string, { label: string; color: string; Icon: typeof ShieldCheck }> = {
    admin: { label: 'Admin', color: 'text-[var(--color-admin-dark)] bg-[var(--color-admin-soft)]', Icon: ShieldCheck },
    petugas: { label: 'Petugas', color: 'text-[var(--color-operator-dark)] bg-[var(--color-operator-soft)]', Icon: Shield },
    member: { label: 'Member', color: 'text-[var(--color-member-dark)] bg-[var(--color-member-soft)]', Icon: User },
};

interface UserForm {
    name: string;
    email: string;
    password: string;
    role: string;
    phone: string;
    address: string;
}

export default function PenggunaIndex({ users, filters }: { users: any; filters: any }) {
    const { auth } = usePage().props as any;
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<AppUser | null>(null);

    const searchForm = useForm({ search: filters.search || '', role: filters.role || '' });

    const { data, setData, post, put, delete: destroy, processing, errors, reset } = useForm<UserForm>({
        name: '',
        email: '',
        password: '',
        role: 'member',
        phone: '',
        address: '',
    });

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        searchForm.get(adminPenggunaIndex.url());
    };

    const openCreate = () => {
        reset();
        setData('role', 'member');
        setEditingUser(null);
        setShowModal(true);
    };

    const openEdit = (user: AppUser) => {
        setEditingUser(user);
        setData({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role,
            phone: user.phone || '',
            address: user.address || '',
        });
        setShowModal(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editingUser) {
            put(adminPenggunaUpdate.url({ pengguna: editingUser.id }), {
                onSuccess: () => setShowModal(false),
            });
        } else {
            post(adminPenggunaStore.url(), {
                onSuccess: () => setShowModal(false),
            });
        }
    };

    const handleDelete = (user: AppUser) => {
        if (user.id === auth.user.id) {
            alert('Anda tidak dapat menghapus akun Anda sendiri.');
            return;
        }
        if (confirm(`Hapus pengguna "${user.name}"? Tindakan ini tidak dapat dibatalkan.`)) {
            destroy(adminPenggunaDestroy.url({ pengguna: user.id }));
        }
    };

    const inputClass = (field: string) =>
        `flex h-10 w-full rounded-md border px-3 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 ${
            (errors as any)[field]
                ? 'border-destructive focus:ring-destructive bg-destructive/5'
                : 'border-input bg-background focus:border-primary focus:ring-primary'
        }`;

    return (
        <>
            <Head title="Manajemen Pengguna" />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Manajemen Pengguna</h1>
                        <p className="text-muted-foreground mt-1">Kelola akun pengguna sistem perpustakaan.</p>
                    </div>
                    <button
                        onClick={openCreate}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Pengguna
                    </button>
                </div>

                <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                    {/* Filters */}
                    <div className="p-4 border-b bg-muted/20">
                        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
                            <div className="relative flex-1 max-w-sm">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="Cari nama, email, ID member..."
                                    className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    value={searchForm.data.search}
                                    onChange={e => searchForm.setData('search', e.target.value)}
                                />
                            </div>
                            <select
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                                value={searchForm.data.role}
                                onChange={e => searchForm.setData('role', e.target.value)}
                            >
                                <option value="">Semua Peran</option>
                                <option value="admin">Admin</option>
                                <option value="petugas">Petugas</option>
                                <option value="member">Member</option>
                            </select>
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
                                    <th className="px-6 py-3 font-medium">Pengguna</th>
                                    <th className="px-6 py-3 font-medium">ID Member</th>
                                    <th className="px-6 py-3 font-medium text-center">Peran</th>
                                    <th className="px-6 py-3 font-medium">Kontak</th>
                                    <th className="px-6 py-3 font-medium whitespace-nowrap">Bergabung</th>
                                    <th className="px-6 py-3 font-medium text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {users.data.length > 0 ? (
                                    users.data.map((user: AppUser) => {
                                        const roleInfo = ROLE_LABELS[user.role];
                                        const RoleIcon = roleInfo.Icon;
                                        return (
                                            <tr key={user.id} className="hover:bg-muted/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                                            <span className="text-sm font-semibold text-primary">
                                                                {user.name.charAt(0).toUpperCase()}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <div className="font-medium flex items-center gap-1">
                                                                {user.name}
                                                                {user.id === auth.user.id && (
                                                                    <span className="text-xs text-muted-foreground">(Anda)</span>
                                                                )}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">{user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                                                    {user.member_id || '-'}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${roleInfo.color}`}>
                                                        <RoleIcon className="h-3 w-3" />
                                                        {roleInfo.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-muted-foreground text-xs">
                                                    {user.phone || '-'}
                                                </td>
                                                <td className="px-6 py-4 text-muted-foreground text-xs whitespace-nowrap">
                                                    {new Date(user.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => openEdit(user)}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-input bg-background text-muted-foreground shadow-sm hover:bg-accent hover:text-accent-foreground"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                            <span className="sr-only">Edit</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(user)}
                                                            disabled={user.id === auth.user.id}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-destructive/20 bg-destructive/10 text-destructive shadow-sm hover:bg-destructive hover:text-destructive-foreground disabled:opacity-40 disabled:cursor-not-allowed"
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
                                        <td colSpan={6} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                <Users className="h-8 w-8 opacity-40" />
                                                <p>Tidak ada pengguna yang ditemukan.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {users.links && users.links.length > 3 && (
                        <div className="border-t p-4 flex justify-end bg-muted/20">
                            <div className="flex gap-1">
                                {users.links.map((link: any, i: number) => (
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
                    <div className="relative w-full max-w-lg rounded-xl border bg-card shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b px-6 py-4 sticky top-0 bg-card z-10">
                            <h2 className="text-lg font-semibold">
                                {editingUser ? `Edit: ${editingUser.name}` : 'Tambah Pengguna'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="text-sm font-medium mb-1.5 block">
                                    Nama Lengkap <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="Nama lengkap pengguna"
                                    className={inputClass('name')}
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    autoFocus
                                />
                                {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1.5 block">
                                    Email <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="email"
                                    placeholder="email@contoh.com"
                                    className={inputClass('email')}
                                    value={data.email}
                                    onChange={e => setData('email', e.target.value)}
                                />
                                {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1.5 block">
                                    Password {editingUser && <span className="text-xs text-muted-foreground">(kosongkan jika tidak diubah)</span>}
                                    {!editingUser && <span className="text-destructive">*</span>}
                                </label>
                                <input
                                    type="password"
                                    placeholder={editingUser ? 'Biarkan kosong untuk tidak mengubah' : 'Minimal 8 karakter'}
                                    className={inputClass('password')}
                                    value={data.password}
                                    onChange={e => setData('password', e.target.value)}
                                />
                                {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password}</p>}
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1.5 block">
                                    Peran <span className="text-destructive">*</span>
                                </label>
                                <select
                                    className={`${inputClass('role')} cursor-pointer`}
                                    value={data.role}
                                    onChange={e => setData('role', e.target.value)}
                                >
                                    <option value="member">Member</option>
                                    <option value="petugas">Petugas</option>
                                    <option value="admin">Admin</option>
                                </select>
                                {errors.role && <p className="mt-1 text-xs text-destructive">{errors.role}</p>}
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1.5 block">No. Telepon</label>
                                <input
                                    type="tel"
                                    placeholder="08xx-xxxx-xxxx"
                                    className={inputClass('phone')}
                                    value={data.phone}
                                    onChange={e => setData('phone', e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium mb-1.5 block">Alamat</label>
                                <textarea
                                    rows={2}
                                    placeholder="Alamat lengkap..."
                                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:border-primary focus:ring-primary resize-none"
                                    value={data.address}
                                    onChange={e => setData('address', e.target.value)}
                                />
                            </div>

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
                                    {processing ? 'Menyimpan...' : (editingUser ? 'Simpan Perubahan' : 'Tambah Pengguna')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
