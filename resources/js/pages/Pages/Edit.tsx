import { Head, Link, useForm } from '@inertiajs/react';
import { Save, X } from 'lucide-react';

import { Nav } from '../../components/nav';

interface PageData {
    id: number;
    name: string;
    route_path: string;
    icon: string;
    order: number;
}

interface Props {
    page: PageData;
}

export default function Edit({ page }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: page.name,
        route_path: page.route_path,
        icon: page.icon,
        order: page.order,
    });

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title={`Edit ${page.name}`} />

            <Nav />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">Edit {page.name}</h1>
                    <Link href="/pages" className="mt-2 inline-block text-indigo-600 hover:text-indigo-900">
                        Back to Pages
                    </Link>
                </div>

                <div className="bg-white shadow overflow-hidden sm:rounded-md p-6">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            put(`/pages/${page.id}`);
                        }}
                    >
                        <div className="mb-4">
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                Name
                            </label>
                            <input
                                type="text"
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className={`mt-1 block w-full rounded-md border ${
                                    errors.name ? 'border-red-500' : 'border-gray-300'
                                } px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm`}
                                autoFocus
                            />
                            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                        </div>

                        <div className="mb-4">
                            <label htmlFor="route_path" className="block text-sm font-medium text-gray-700">
                                Route path
                            </label>
                            <input
                                type="text"
                                id="route_path"
                                value={data.route_path}
                                onChange={(e) => setData('route_path', e.target.value)}
                                className={`mt-1 block w-full rounded-md border font-mono ${
                                    errors.route_path ? 'border-red-500' : 'border-gray-300'
                                } px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm`}
                            />
                            {errors.route_path && (
                                <p className="mt-1 text-sm text-red-600">{errors.route_path}</p>
                            )}
                        </div>

                        <div className="mb-4">
                            <label htmlFor="icon" className="block text-sm font-medium text-gray-700">
                                Icon{' '}
                                <span className="font-normal text-gray-500">(Lucide icon name)</span>
                            </label>
                            <input
                                type="text"
                                id="icon"
                                value={data.icon}
                                onChange={(e) => setData('icon', e.target.value)}
                                className={`mt-1 block w-full rounded-md border font-mono ${
                                    errors.icon ? 'border-red-500' : 'border-gray-300'
                                } px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm`}
                            />
                            {errors.icon && <p className="mt-1 text-sm text-red-600">{errors.icon}</p>}
                        </div>

                        <div className="mb-6">
                            <label htmlFor="order" className="block text-sm font-medium text-gray-700">
                                Order
                            </label>
                            <input
                                type="number"
                                id="order"
                                value={data.order}
                                onChange={(e) => setData('order', Number(e.target.value))}
                                className={`mt-1 block w-32 rounded-md border ${
                                    errors.order ? 'border-red-500' : 'border-gray-300'
                                } px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm`}
                            />
                            {errors.order && <p className="mt-1 text-sm text-red-600">{errors.order}</p>}
                        </div>

                        <div className="flex items-center justify-end gap-4">
                            <Link
                                href="/pages"
                                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md font-medium text-sm text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                                <X size={16} aria-hidden="true" />
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 border border-transparent rounded-md font-medium text-sm text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50"
                            >
                                <Save size={16} aria-hidden="true" />
                                {processing ? 'Saving…' : 'Save Page'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
