import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';

import { confirmDialog } from '../../components/confirmDialog';
import { Flash } from '../../components/flash';
import { Nav } from '../../components/nav';

interface PageRow {
    id: number;
    name: string;
    route_path: string;
    icon: string;
    order: number;
}

interface Props {
    pages: PageRow[];
    status: string | null;
    error: string | null;
}

export default function Index({ pages, status, error }: Props) {
    const handleDelete = async (id: number, name: string) => {
        const confirmed = await confirmDialog({
            title: 'Remove this page?',
            text: `${name} and all its role permissions will be deleted.`,
            confirmLabel: 'Remove',
        });

        if (confirmed) {
            router.delete(`/pages/${id}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Pages" />

            <Nav />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Pages</h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Every screen in the app. Add a page here, then set which roles can
                            access it on Page Permissions.
                        </p>
                    </div>

                    <Link
                        href="/pages/create"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 active:bg-red-900 focus:outline-none focus:ring ring-red-300 disabled:opacity-25 transition ease-in-out duration-150"
                    >
                        <Plus size={16} aria-hidden="true" />
                        Add Page
                    </Link>
                </div>

                <Flash status={status} error={error} />

                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Path
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Icon
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Order
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {pages.map((page) => (
                                <tr key={page.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {page.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                                        {page.route_path}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                                        {page.icon}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {page.order}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={`/pages/${page.id}/edit`}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                            >
                                                <Pencil size={14} aria-hidden="true" />
                                                Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(page.id, page.name)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                            >
                                                <Trash2 size={14} aria-hidden="true" />
                                                Remove
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {pages.length === 0 && (
                        <div className="px-6 py-12 text-center">
                            <p className="text-gray-500">No pages yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
