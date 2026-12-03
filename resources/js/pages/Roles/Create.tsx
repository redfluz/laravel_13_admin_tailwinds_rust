import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';

import { Nav } from '../../components/nav';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({ name: '' });

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Add role" />

            <Nav />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <h1 className="text-3xl font-bold text-gray-900">Add role</h1>
                <p className="mt-1 text-sm text-gray-500">
                    After creating a role, configure what pages it can access on Page Permissions.
                </p>

                <form
                    className="mt-6 bg-white shadow sm:rounded-lg p-6 space-y-6"
                    onSubmit={(event) => {
                        event.preventDefault();
                        post('/roles');
                    }}
                >
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                            Role name
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                            placeholder="blog-editor"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 text-sm px-3 py-2 border"
                        />
                        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 active:bg-red-900 focus:outline-none focus:border-red-900 focus:ring ring-red-300 disabled:opacity-25 transition ease-in-out duration-150"
                        >
                            <Save size={16} aria-hidden="true" />
                            Create role
                        </button>

                        <Link
                            href="/roles"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                        >
                            <ArrowLeft size={16} aria-hidden="true" />
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
