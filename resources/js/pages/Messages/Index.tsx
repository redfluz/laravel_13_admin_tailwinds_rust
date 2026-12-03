import { Head, Link } from '@inertiajs/react';
import { MessageCircle, Plus } from 'lucide-react';
import { useState } from 'react';

import { Nav } from '../../components/nav';

interface User {
    id: number;
    name: string;
    email: string;
}
interface Message {
    message: string | null;
    attachment_type: string | null;
    created_at: string;
}
interface RecentUser {
    user: User;
    unread_count: number;
    last_message: Message | null;
}

export default function Index({ recent_users, all_users }: { recent_users: RecentUser[]; all_users: User[] }) {
    const [selected, setSelected] = useState('');
    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Messages" />
            <Nav />
            <main className="max-w-6xl mx-auto px-4 py-10">
                <div className="bg-white shadow sm:rounded-lg overflow-hidden" style={{ height: '70vh' }}>
                    <aside className="w-full md:w-96 h-full border-r flex flex-col">
                        <div className="px-4 py-3 border-b flex justify-between items-center">
                            <h1 className="font-semibold">Conversations</h1>
                            <select
                                aria-label="Start a conversation"
                                value={selected}
                                onChange={(e) => setSelected(e.target.value)}
                                className="text-sm border rounded px-2 py-1"
                            >
                                <option value="">New conversation</option>
                                {all_users.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name}
                                    </option>
                                ))}
                            </select>
                            {selected && (
                                <Link href={`/messages/${selected}`} className="text-red-700">
                                    <Plus size={18} />
                                </Link>
                            )}
                        </div>
                        <div className="overflow-y-auto">
                            {recent_users.length ? (
                                recent_users.map(({ user, unread_count, last_message }) => (
                                    <Link
                                        key={user.id}
                                        href={`/messages/${user.id}`}
                                        className="flex items-center gap-3 px-4 py-3 border-b hover:bg-gray-50"
                                    >
                                        <span className="w-10 h-10 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-semibold">
                                            {user.name[0]?.toUpperCase()}
                                        </span>
                                        <span className="flex-1 min-w-0">
                                            <b className="block truncate text-sm">{user.name}</b>
                                            <small className="text-gray-500 truncate block">
                                                {last_message?.attachment_type
                                                    ? '📎 Attachment'
                                                    : last_message?.message || 'No messages yet'}
                                            </small>
                                        </span>
                                        {unread_count > 0 && (
                                            <span className="rounded-full bg-red-600 text-white text-xs px-2">
                                                {unread_count}
                                            </span>
                                        )}
                                    </Link>
                                ))
                            ) : (
                                <div className="p-8 text-center text-gray-500">
                                    <MessageCircle className="mx-auto mb-2 opacity-40" />
                                    No conversations yet.
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}
