import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Ban, Save, Trash2 } from 'lucide-react';

import { confirmDialog } from '../../components/confirmDialog';
import { Flash } from '../../components/flash';
import { Nav } from '../../components/nav';

interface Role {
    id: number;
    name: string;
}

interface Props {
    role: Role;
                                                          
    locked: boolean;
    status: string | null;
    error: string | null;
}

export default function Edit({ role, locked, status, error }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: role.name,
    });

    const handleDelete = async () => {
        const confirmed = await confirmDialog({
            title: 'Delete this role?',
            text: `${data.name} will be removed and users with this role will lose access.`,
            confirmLabel: 'Delete',
        });

        if (confirmed) {
            router.delete(`/roles/${role.id}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title={`Edit ${role.name}`} />

            <Nav />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <h1 className="text-3xl font-bold text-gray-900">Edit {role.name}</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Change permissions for this role on the Page Permissions page.
                </p>

                <div className="mt-6">
                    <Flash status={status} error={error} />
                </div>

                <form
                    className="mt-6 bg-white shadow sm:rounded-lg p-6 space-y-6"
                    onSubmit={(event) => {
                        event.preventDefault();
                        put(`/roles/${role.id}`);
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
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 text-sm px-3 py-2 border"
                        />
                        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 active:bg-red-900 focus:outline-none focus:border-red-900 focus:ring ring-red-300 disabled:opacity-25 transition ease-in-out duration-150"
                        >
                            <Save size={16} aria-hidden="true" />
                            Save
                        </button>

                        {locked ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 border border-gray-300 rounded-md font-semibold text-xs text-gray-500 uppercase tracking-widest">
                                <Ban size={14} aria-hidden="true" />
                                Cannot delete
                            </span>
                        ) : (
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 active:bg-red-900 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition ease-in-out duration-150"
                            >
                                <Trash2 size={14} aria-hidden="true" />
                                Delete
                            </button>
                        )}

                        <Link
                            href="/roles"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                        >
                            <ArrowLeft size={16} aria-hidden="true" />
                            Back
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
