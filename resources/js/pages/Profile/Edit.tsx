import { Head, useForm, usePage } from '@inertiajs/react';
import { Save } from 'lucide-react';

import { Flash } from '../../components/flash';
import { Nav } from '../../components/nav';
import type { SharedProps } from '../../components/auth';

interface Props {
    user: { name: string; email: string };
}

const inputClass =
    'mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm';

export default function Edit({ user }: Props) {
    const { status, error } = usePage().props as unknown as SharedProps;
    const emailForm = useForm({ email: user.email, current_password: '' });
    const passwordForm = useForm({ current_password: '', password: '', password_confirmation: '' });

    const submitEmail = (event: React.FormEvent) => {
        event.preventDefault();
        emailForm.patch('/profile/email', { onSuccess: () => emailForm.reset('current_password') });
    };

    const submitPassword = (event: React.FormEvent) => {
        event.preventDefault();
        passwordForm.patch('/profile/password', { onSuccess: () => passwordForm.reset() });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Profile" />
            <Nav />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Profile</h1>
                <Flash status={status} error={error} />

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="bg-white shadow sm:rounded-lg p-6">
                        <h2 className="text-lg font-semibold text-gray-900">Email address</h2>
                        <p className="mt-1 text-sm text-gray-500">Update the email address used to sign in.</p>
                        <form onSubmit={submitEmail} className="mt-5 space-y-4">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                                <input id="email" type="email" autoComplete="email" className={inputClass} value={emailForm.data.email} onChange={(event) => emailForm.setData('email', event.target.value)} />
                                {emailForm.errors.email && <p className="mt-1 text-sm text-red-600">{emailForm.errors.email}</p>}
                            </div>
                            <div>
                                <label htmlFor="email_current_password" className="block text-sm font-medium text-gray-700">Current password</label>
                                <input id="email_current_password" type="password" autoComplete="current-password" className={inputClass} value={emailForm.data.current_password} onChange={(event) => emailForm.setData('current_password', event.target.value)} />
                                {emailForm.errors.current_password && <p className="mt-1 text-sm text-red-600">{emailForm.errors.current_password}</p>}
                            </div>
                            <button type="submit" disabled={emailForm.processing} className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
                                <Save size={16} /> Save email
                            </button>
                        </form>
                    </section>

                    <section className="bg-white shadow sm:rounded-lg p-6">
                        <h2 className="text-lg font-semibold text-gray-900">Change password</h2>
                        <p className="mt-1 text-sm text-gray-500">Use at least 8 characters and confirm the new password.</p>
                        <form onSubmit={submitPassword} className="mt-5 space-y-4">
                            <div>
                                <label htmlFor="password_current_password" className="block text-sm font-medium text-gray-700">Current password</label>
                                <input id="password_current_password" type="password" autoComplete="current-password" className={inputClass} value={passwordForm.data.current_password} onChange={(event) => passwordForm.setData('current_password', event.target.value)} />
                                {passwordForm.errors.current_password && <p className="mt-1 text-sm text-red-600">{passwordForm.errors.current_password}</p>}
                            </div>
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700">New password</label>
                                <input id="password" type="password" autoComplete="new-password" className={inputClass} value={passwordForm.data.password} onChange={(event) => passwordForm.setData('password', event.target.value)} />
                                {passwordForm.errors.password && <p className="mt-1 text-sm text-red-600">{passwordForm.errors.password}</p>}
                            </div>
                            <div>
                                <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700">Confirm new password</label>
                                <input id="password_confirmation" type="password" autoComplete="new-password" className={inputClass} value={passwordForm.data.password_confirmation} onChange={(event) => passwordForm.setData('password_confirmation', event.target.value)} />
                            </div>
                            <button type="submit" disabled={passwordForm.processing} className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
                                <Save size={16} /> Update password
                            </button>
                        </form>
                    </section>
                </div>
            </main>
        </div>
    );
}
