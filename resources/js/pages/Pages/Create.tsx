import { Head, Link, useForm } from '@inertiajs/react';
import { Plus, X } from 'lucide-react';

import { Nav } from '../../components/nav';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        route_path: '',
        icon: 'layout-list',
        order: 0,
    });

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Add Page" />

            <Nav />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">Add Page</h1>
                    <Link href="/pages" className="mt-2 inline-block text-indigo-600 hover:text-indigo-900">
                        Back to Pages
                    </Link>
                </div>

                <div className="bg-white shadow overflow-hidden sm:rounded-md p-6">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            post('/pages');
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
                                placeholder="Users"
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
                                placeholder="/users"
                                className={`mt-1 block w-full rounded-md border font-mono ${
                                    errors.route_path ? 'border-red-500' : 'border-gray-300'
                                } px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm`}
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                The base path of the page, e.g. <code>/blog</code>. All sub-paths like{' '}
                                <code>/blog/create</code> are covered automatically.
                            </p>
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
                                placeholder="layout-list"
                                className={`mt-1 block w-full rounded-md border font-mono ${
                                    errors.icon ? 'border-red-500' : 'border-gray-300'
                                } px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm`}
                            />
                            {errors.icon && <p className="mt-1 text-sm text-red-600">{errors.icon}</p>}
                        </div>

                        <div className="mb-6">
                            <label htmlFor="order" className="block text-sm font-medium text-gray-700">
                                Order{' '}
                                <span className="font-normal text-gray-500">(lower = further left in nav)</span>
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
                                <Plus size={16} aria-hidden="true" />
                                {processing ? 'Adding…' : 'Add Page'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
