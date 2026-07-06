import { Link, usePage } from '@inertiajs/react';
import {
    Book, BookOpen, FileText, FolderTree, LayoutGrid,
    LibrarySquare, Users, ClipboardList, Wallet,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as adminBukuIndex } from '@/routes/admin/buku';
import { index as adminEbookIndex } from '@/routes/admin/ebook';
import { index as adminDendaIndex } from '@/routes/admin/denda';
import { index as adminKategoriIndex } from '@/routes/admin/kategori';
import { index as adminPeminjamanIndex } from '@/routes/admin/peminjaman';
import { index as adminPenggunaIndex } from '@/routes/admin/pengguna';
import { index as katalogIndex } from '@/routes/katalog';
import { history as memberLoansHistory } from '@/routes/member/loans';
import { index as memberEbookIndex } from '@/routes/member/ebooks';
import type { NavItem } from '@/types';

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { auth } = usePage().props as any;
    const user = auth?.user;

    const isAdmin    = user?.role === 'admin';
    const isPetugas  = user?.role === 'petugas';
    const isMember   = user?.role === 'member';

    const mainNavItems: NavItem[] = [
        { title: 'Dashboard',    href: dashboard(),      icon: LayoutGrid },
        { title: 'Katalog Buku', href: katalogIndex(),   icon: BookOpen   },
    ];

    if (isMember) {
        mainNavItems.push(
            {
                title: 'Riwayat Pinjam',
                href: memberLoansHistory(),
                icon: ClipboardList,
            },
            {
                title: 'E-book',
                href: memberEbookIndex(),
                icon: FileText,
            },
        );
    }

    if (isAdmin || isPetugas) {
        mainNavItems.push(
            { title: 'Kelola Pinjaman', href: adminPeminjamanIndex(), icon: LibrarySquare },
            { title: 'Kelola Denda',    href: adminDendaIndex(),      icon: Wallet        },
            { title: 'Manajemen Buku',  href: adminBukuIndex(),       icon: Book         },
            { title: 'Manajemen E-book', href: adminEbookIndex(),     icon: FileText     },
        );
    }

    if (isAdmin) {
        mainNavItems.push(
            { title: 'Kategori', href: adminKategoriIndex(), icon: FolderTree },
            { title: 'Pengguna', href: adminPenggunaIndex(), icon: Users      },
        );
    }

    return (
        <Sidebar collapsible="icon" variant="inset" {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}