import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Link, usePage } from '@inertiajs/react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';

export function NotificationBell() {
    const { props } = usePage();
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState<number>((props as any).unreadNotificationsCount || 0);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchNotifications();
        }
    }, [isOpen]);

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/notifikasi');
            const data = await res.json();
            setNotifications(data.notifications);
            setUnreadCount(data.unread_count);
        } catch (e) {
            console.error("Failed to fetch notifications");
        }
    };

    const markAsRead = async (id: string) => {
        try {
            await fetch(`/notifikasi/${id}/read`, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': (document.head.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || ''
                }
            });
            fetchNotifications();
        } catch (e) {
            console.error("Failed to mark as read");
        }
    };

    const markAllRead = async () => {
         try {
            await fetch(`/notifikasi/read-all`, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': (document.head.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || ''
                }
            });
            fetchNotifications();
        } catch (e) {
            console.error("Failed to mark all as read");
        }
    }

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <button className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-primary">
                    <Bell className="h-5 w-5 text-slate-600 dark:text-slate-300" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900">
                            {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                    )}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-0 overflow-hidden border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="font-semibold text-sm">Notifikasi</h3>
                    {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-xs text-primary hover:underline font-medium">
                            Tandai semua dibaca
                        </button>
                    )}
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                    {notifications.length > 0 ? (
                        notifications.map((notif) => (
                            <div key={notif.id} className="relative group">
                                <DropdownMenuItem 
                                    className="flex flex-col items-start px-4 py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 last:border-0 rounded-none focus:bg-slate-50 dark:focus:bg-slate-800/50"
                                    onClick={() => markAsRead(notif.id)}
                                >
                                    <div className="flex items-center justify-between w-full mb-1">
                                        <span className="text-xs font-semibold text-primary">{notif.type === 'due_soon' ? 'Jatuh Tempo' : 'Buku Tersedia'}</span>
                                        <span className="text-[10px] text-muted-foreground">{notif.created_at}</span>
                                    </div>
                                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-snug line-clamp-3">
                                        {notif.message}
                                    </p>
                                </DropdownMenuItem>
                            </div>
                        ))
                    ) : (
                        <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                            Belum ada notifikasi baru.
                        </div>
                    )}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
