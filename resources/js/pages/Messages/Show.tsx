import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Paperclip, Reply, Send, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';

import { useAuthUser } from '../../components/auth';
import { Nav } from '../../components/nav';

interface User {
    id: number;
    name: string;
    email: string;
}
interface Message {
    id: number;
    sender_id: number;
    receiver_id: number;
    parent_id: number | null;
    message: string | null;
    attachment: string | null;
    attachment_type: string | null;
    original_name: string | null;
    is_read: boolean;
    created_at: string;
}
interface RecentUser {
    user: User;
    unread_count: number;
    last_message: Message | null;
}

export default function Show({
    contact,
    messages: initial,
    recent_users,
    all_users,
}: {
    contact: User;
    messages: Message[];
    recent_users: RecentUser[];
    all_users: User[];
}) {
    const auth = useAuthUser();
    const [messages, setMessages] = useState(initial);
    const [text, setText] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [reply, setReply] = useState<Message | null>(null);
    const [busy, setBusy] = useState(false);
    const bottom = useRef<HTMLDivElement>(null);
    useEffect(() => setMessages(initial), [initial]);
    useEffect(() => bottom.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);
    useEffect(() => {
        if (!auth) return;
        const echo = (window as any).Echo;
        if (!echo) return;
        const channel = echo.private(`chat.${auth.id}`);
        channel.listen('.SessionRevoked', () => {
            echo.disconnect();
            window.location.assign('/login');
        });
        channel.listen('.MessageSent', (e: { message: Message }) => {
            const m = e.message;
            if (
                (m.sender_id === contact.id && m.receiver_id === auth.id) ||
                (m.sender_id === auth.id && m.receiver_id === contact.id)
            )
                setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
        });
        channel.listen('.MessageDeleted', (e: { message_id: number }) =>
            setMessages((prev) => prev.filter((m) => m.id !== e.message_id)),
        );
        return () => echo.leave(`chat.${auth.id}`);
    }, [auth?.id, contact.id]);
    const send = async (e: FormEvent) => {
        e.preventDefault();
        if (busy || (!text.trim() && !file)) return;
        setBusy(true);
        const body = new FormData();
        if (text.trim()) body.set('message', text.trim());
        if (file) body.set('attachment', file);
        if (reply) body.set('parent_id', String(reply.id));
        try {
            const response = await fetch(`/messages/${contact.id}/send`, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    Accept: 'application/json',
                },
                body,
            });
            if (response.ok) {
                const result = await response.json();
                setMessages((prev) =>
                    prev.some((m) => m.id === result.message.id) ? prev : [...prev, result.message],
                );
                setText('');
                setFile(null);
                setReply(null);
            }
        } finally {
            setBusy(false);
        }
    };
    const remove = async (message: Message, mode: 'me' | 'everyone') => {
        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
        const r = await fetch(`/messages/message/${message.id}`, {
            method: 'DELETE',
            headers: { 'X-CSRF-TOKEN': token, 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ mode }),
        });
        if (r.ok) setMessages((prev) => prev.filter((m) => m.id !== message.id));
    };
    return (
        <div className="min-h-screen bg-gray-50">
            <Head title={`Chat with ${contact.name}`} />
            <Nav />
            <main className="max-w-7xl mx-auto p-4 py-8">
                <div className="bg-white shadow rounded-lg overflow-hidden flex" style={{ height: '75vh' }}>
                    <aside className="hidden md:block w-72 border-r overflow-y-auto">
                        {recent_users.map(({ user, last_message, unread_count }) => (
                            <Link
                                key={user.id}
                                href={`/messages/${user.id}`}
                                className={`block p-3 border-b ${user.id === contact.id ? 'bg-red-50' : ''}`}
                            >
                                <b>{user.name}</b>
                                <small className="block truncate text-gray-500">
                                    {last_message?.message || 'Attachment'}
                                </small>
                                {unread_count > 0 && <small className="text-red-600">{unread_count} unread</small>}
                            </Link>
                        ))}
                        {all_users
                            .filter((u) => !recent_users.some((r) => r.user.id === u.id))
                            .map((u) => (
                                <Link key={u.id} href={`/messages/${u.id}`} className="block p-3 border-b text-sm">
                                    {u.name}
                                </Link>
                            ))}
                    </aside>
                    <section className="flex-1 flex flex-col min-w-0">
                        <header className="px-4 py-3 border-b flex items-center gap-3">
                            <Link href="/messages" aria-label="Back">
                                <ArrowLeft size={18} />
                            </Link>
                            <b>{contact.name}</b>
                        </header>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {messages.map((m) => (
                                <div
                                    key={m.id}
                                    className={`flex ${m.sender_id === auth?.id ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[80%] rounded-xl px-4 py-2 ${m.sender_id === auth?.id ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-900'}`}
                                    >
                                        {m.parent_id && <small className="block opacity-70">↳ Reply</small>}
                                        {m.message && <p className="whitespace-pre-wrap break-words">{m.message}</p>}
                                        {m.attachment && (
                                            <a
                                                className="underline text-sm"
                                                href={`/messages/${m.id}/attachment`}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                {m.attachment_type === 'image'
                                                    ? 'View image'
                                                    : m.original_name || 'Download attachment'}
                                            </a>
                                        )}
                                        <div className="flex justify-end gap-2 mt-1 opacity-70">
                                            <button title="Reply" onClick={() => setReply(m)}>
                                                <Reply size={13} />
                                            </button>
                                            <button title="Remove for me" onClick={() => remove(m, 'me')}>
                                                <Trash2 size={13} />
                                            </button>
                                            {m.sender_id === auth?.id && (
                                                <button
                                                    title="Remove for everyone"
                                                    onClick={() => remove(m, 'everyone')}
                                                >
                                                    <X size={13} />
                                                </button>
                                            )}
                                            <small>
                                                {new Date(m.created_at).toLocaleTimeString([], {
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={bottom} />
                        </div>
                        <form onSubmit={send} className="p-3 border-t">
                            {reply && (
                                <div className="mb-2 text-xs text-gray-500 flex justify-between">
                                    Replying to: {reply.message || 'attachment'}
                                    <button type="button" onClick={() => setReply(null)}>
                                        <X size={14} />
                                    </button>
                                </div>
                            )}
                            {file && (
                                <div className="mb-2 text-xs text-gray-600">
                                    {file.name}{' '}
                                    <button type="button" onClick={() => setFile(null)}>
                                        <X size={13} />
                                    </button>
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <label className="cursor-pointer p-2 text-gray-500">
                                    <Paperclip size={18} />
                                    <input
                                        className="hidden"
                                        type="file"
                                        accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.zip"
                                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    />
                                </label>
                                <input
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    className="flex-1 rounded-full border-gray-300"
                                    placeholder="Write a message…"
                                />
                                <button
                                    disabled={busy || (!text.trim() && !file)}
                                    className="p-2 rounded-full bg-red-600 text-white disabled:opacity-50"
                                >
                                    <Send size={17} />
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            </main>
        </div>
    );
}
