import { Head, useForm, usePage } from '@inertiajs/react';
import { Eye, EyeOff, Save } from 'lucide-react';
import { useState } from 'react';

import { Flash } from '../../components/flash';
import { Nav } from '../../components/nav';
import type { SharedProps } from '../../components/auth';

interface Props {
    user: { name: string; email: string };
}

const inputClass =
    'mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm';

const passwordInputClass = `${inputClass} pr-10`;

type PasswordField = 'emailCurrent' | 'current' | 'password' | 'confirmation';

function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
        >
            {visible ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
        </button>
    );
}

export default function Edit({ user }: Props) {
    const { status, error } = usePage().props as unknown as SharedProps;
    const emailForm = useForm({ email: user.email, current_password: '' });
    const passwordForm = useForm({ current_password: '', password: '', password_confirmation: '' });
    const [visiblePasswords, setVisiblePasswords] = useState<Record<PasswordField, boolean>>({
        emailCurrent: false,
        current: false,
        password: false,
        confirmation: false,
    });

    const togglePassword = (field: PasswordField) =>
        setVisiblePasswords((current) => ({ ...current, [field]: !current[field] }));

    const newPasswordTooShort = passwordForm.data.password.length > 0 && passwordForm.data.password.length < 8;
    const newPasswordSameAsCurrent = passwordForm.data.password.length > 0 && passwordForm.data.password === passwordForm.data.current_password;
    const passwordsDoNotMatch = passwordForm.data.password_confirmation.length > 0 && passwordForm.data.password_confirmation !== passwordForm.data.password;
    const passwordFormInvalid = newPasswordTooShort || newPasswordSameAsCurrent || passwordsDoNotMatch;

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
                                <div className="relative">
                                    <input id="email_current_password" type={visiblePasswords.emailCurrent ? 'text' : 'password'} autoComplete="current-password" className={passwordInputClass} value={emailForm.data.current_password} onChange={(event) => emailForm.setData('current_password', event.target.value)} />
                                    <PasswordToggle visible={visiblePasswords.emailCurrent} onToggle={() => togglePassword('emailCurrent')} />
                                </div>
                                {emailForm.errors.current_password && <p className="mt-1 text-sm text-red-600">{emailForm.errors.current_password}</p>}
                            </div>
                            <button type="submit" disabled={emailForm.processing} className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
                                <Save size={16} /> Save email
                            </button>
                        </form>
                    </section>

                    <section className="bg-white shadow sm:rounded-lg p-6">
                        <h2 className="text-lg font-semibold text-gray-900">Change password</h2>
                        <p className="mt-1 text-sm text-gray-500">Confirm your current password first, then choose a new one.</p>
                        <form onSubmit={submitPassword} className="mt-5 space-y-4">
                            <div>
                                <label htmlFor="password_current_password" className="block text-sm font-medium text-gray-700">Current password</label>
                                <div className="relative">
                                    <input id="password_current_password" type={visiblePasswords.current ? 'text' : 'password'} autoComplete="current-password" className={passwordInputClass} value={passwordForm.data.current_password} onChange={(event) => passwordForm.setData('current_password', event.target.value)} />
                                    <PasswordToggle visible={visiblePasswords.current} onToggle={() => togglePassword('current')} />
                                </div>
                                <p className="mt-1 text-xs text-gray-500">Enter the password you use to sign in today.</p>
                                {passwordForm.errors.current_password && <p className="mt-1 text-sm text-red-600">{passwordForm.errors.current_password}</p>}
                            </div>

                            <div className="border-t border-gray-200 pt-4">
                                <h3 className="text-sm font-semibold text-gray-900">New password</h3>
                                <p className="mt-1 text-xs text-gray-500">Use at least 8 characters and choose something different from your current password.</p>

                                <div className="mt-4">
                                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">New password</label>
                                    <div className="relative">
                                        <input id="password" type={visiblePasswords.password ? 'text' : 'password'} autoComplete="new-password" className={passwordInputClass} value={passwordForm.data.password} onChange={(event) => passwordForm.setData('password', event.target.value)} />
                                        <PasswordToggle visible={visiblePasswords.password} onToggle={() => togglePassword('password')} />
                                    </div>
                                    {newPasswordTooShort && <p className="mt-1 text-sm text-red-600">New password must be at least 8 characters.</p>}
                                    {!newPasswordTooShort && newPasswordSameAsCurrent && <p className="mt-1 text-sm text-red-600">New password must be different from your current password.</p>}
                                    {!newPasswordTooShort && !newPasswordSameAsCurrent && passwordForm.errors.password && <p className="mt-1 text-sm text-red-600">{passwordForm.errors.password}</p>}
                                </div>

                                <div className="mt-4">
                                    <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700">Confirm new password</label>
                                    <div className="relative">
                                        <input id="password_confirmation" type={visiblePasswords.confirmation ? 'text' : 'password'} autoComplete="new-password" className={passwordInputClass} value={passwordForm.data.password_confirmation} onChange={(event) => passwordForm.setData('password_confirmation', event.target.value)} />
                                        <PasswordToggle visible={visiblePasswords.confirmation} onToggle={() => togglePassword('confirmation')} />
                                    </div>
                                    {passwordsDoNotMatch && <p className="mt-1 text-sm text-red-600">Passwords do not match.</p>}
                                </div>
                            </div>

                            <button type="submit" disabled={passwordForm.processing || passwordFormInvalid} className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
                                <Save size={16} /> Update password
                            </button>
                        </form>
                    </section>
                </div>
            </main>
        </div>
    );
}
