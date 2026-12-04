import { Link, router, usePage, usePoll } from '@inertiajs/react';
import {
    Activity,
    BookOpen,
    KeyRound,
    LayoutList,
    MessageCircle,
    Link2,
    LogOut,
    LucideIcon,
    ShieldCheck,
    SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useRef } from 'react';

import { useAuthUser, useNav, useRoles, useUnreadMessageCount } from './auth';
import { playNotificationSound, registerNotificationSoundUnlock } from '../lib/notification-sound';

const ICON_MAP: Record<string, LucideIcon> = {
    'layout-list': LayoutList,
    'shield-check': ShieldCheck,
    'key-round': KeyRound,
    'book-open': BookOpen,
    'sliders-horizontal': SlidersHorizontal,
    'link-2': Link2,
    activity: Activity,
    'message-circle': MessageCircle,
};

function NavIcon({ name }: { name: string }) {
    const Icon = ICON_MAP[name] ?? LayoutList;
    return <Icon size={16} aria-hidden="true" />;
}

export function Nav() {
    const user = useAuthUser();
    const roles = useRoles();
    const nav = useNav();
    const unreadCount = useUnreadMessageCount();
    const { url } = usePage();
    usePoll(5000, { only: ['auth'] });

    const previousUnreadCount = useRef(unreadCount);

    useEffect(() => {
        registerNotificationSoundUnlock();
    }, []);

    useEffect(() => {
        if (unreadCount > previousUnreadCount.current) {
            playNotificationSound();
        }
        previousUnreadCount.current = unreadCount;
    }, [unreadCount]);

    return (
        <header className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
                <nav className="flex items-center gap-1" aria-label="Main">
                    {nav
                        .filter((page) => page.route_path !== '/messages')
                        .map((page) => {
                            const active = url === page.route_path || url.startsWith(page.route_path + '/');
                            return (
                                <Link
                                    key={page.route_path}
                                    href={page.route_path}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition ease-in-out duration-150 ${
                                        active
                                            ? 'bg-gray-100 text-gray-900'
                                            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                                    }`}
                                >
                                    <NavIcon name={page.icon} />
                                    {page.name}
                                </Link>
                            );
                        })}
                </nav>

                <div className="flex items-center gap-3">
                    {roles.length > 0 && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-50 text-red-700 text-xs font-medium uppercase tracking-wider">
                            <ShieldCheck size={13} aria-hidden="true" />
                            {roles.join(', ')}
                        </span>
                    )}

                    <Link
                        href="/messages"
                        className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition ease-in-out duration-150 ${
                            url.startsWith('/messages')
                                ? 'bg-gray-100 text-gray-900'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                        title="Messages"
                    >
                        <MessageCircle size={16} aria-hidden="true" />
                        Messages
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold leading-none">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </Link>

                    <Link
                        href="/profile"
                        title="Edit profile"
                        className={`text-sm truncate ${url.startsWith('/profile') ? 'text-gray-900 font-medium' : 'text-gray-600 hover:text-gray-900'}`}
                    >
                        {user?.name}
                    </Link>

                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                    >
                        <LogOut size={14} aria-hidden="true" />
                        Sign out
                    </button>
                </div>
            </div>
        </header>
    );
}
