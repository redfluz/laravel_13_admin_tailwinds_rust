import { Head, Link, router } from '@inertiajs/react';
import { FileText, Pencil, Printer, Trash2, UserPlus } from 'lucide-react';

import { useNav } from '../../components/auth';
import { confirmDialog } from '../../components/confirmDialog';
import { Nav } from '../../components/nav';

interface User {
    id: number;
    name: string;
    email: string;
    created_at: string;
    updated_at: string;
}

interface Props {
    users: User[];
    status: string | null;
}

export default function Index({ users, status }: Props) {
    const nav = useNav();
    const navPage = nav.find((p) => p.route_path === '/users');

    const handleDelete = async (id: number, name: string) => {
        const confirmed = await confirmDialog({
            title: 'Do you want to remove this record?',
            text: name,
            confirmLabel: 'Delete',
        });

        if (confirmed) {
            router.delete(`/users/${id}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Users" />

            <Nav />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">Users</h1>

                    <div className="flex items-center gap-3">
                        {(navPage?.can_add ?? false) && (
                            <a
                                href="/users/export/pdf"
                                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                            >
                                <Printer size={16} aria-hidden="true" />
                                Print PDF
                            </a>
                        )}

                        {(navPage?.can_add ?? false) && (
                            <Link
                                href="/users/create"
                                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 active:bg-red-900 focus:outline-none focus:border-red-900 focus:ring ring-red-300 disabled:opacity-25 transition ease-in-out duration-150"
                            >
                                <UserPlus size={16} aria-hidden="true" />
                                Add User
                            </Link>
                        )}
                    </div>
                </div>

                {status && (
                    <div className="mb-4 px-4 py-3 bg-green-100 border border-green-400 text-green-700 rounded flex items-center gap-2">
                        <FileText size={16} aria-hidden="true" />
                        {status}
                    </div>
                )}

                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Email
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Created At
                                </th>
                                {((navPage?.can_update ?? false) || (navPage?.can_remove ?? false)) && (
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {user.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </td>
                                    {((navPage?.can_update ?? false) || (navPage?.can_remove ?? false)) && (
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex items-center justify-end gap-2">
                                                {(navPage?.can_update ?? false) && (
                                                    <Link
                                                        href={`/users/${user.id}/edit`}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-indigo-700 active:bg-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                                    >
                                                        <Pencil size={14} aria-hidden="true" />
                                                        Edit
                                                    </Link>
                                                )}
                                                {(navPage?.can_remove ?? false) && (
                                                    <button
                                                        onClick={() => handleDelete(user.id, user.name)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 active:bg-red-900 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                                    >
                                                        <Trash2 size={14} aria-hidden="true" />
                                                        Delete
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {users.length === 0 && (
                        <div className="px-6 py-12 text-center">
                            <p className="text-gray-500">No users found.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
