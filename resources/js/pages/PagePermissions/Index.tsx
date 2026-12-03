import { Head, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';

import { Flash } from '../../components/flash';
import { Nav } from '../../components/nav';

interface PageRow {
    page_id: number;
    page_name: string;
    can_read: boolean;
    can_add: boolean;
    can_update: boolean;
    can_remove: boolean;
}

interface RoleGrid {
    role_id: number;
    role_name: string;
    pages: PageRow[];
}

interface Props {
    grid: RoleGrid[];
    status: string | null;
    error: string | null;
}

type Actions = { can_read: boolean; can_add: boolean; can_update: boolean; can_remove: boolean };
type FormData = { role_id: number; pages: Record<number, Actions> };

   
                                                                                                  
                                                    
   
export default function Index({ grid, status, error }: Props) {
    const firstRole = grid[0];
    const { data, setData, put, processing } = useForm<FormData>({
        role_id: firstRole?.role_id ?? 0,
        pages: Object.fromEntries(
            (firstRole?.pages ?? []).map((p) => [
                p.page_id,
                {
                    can_read: p.can_read,
                    can_add: p.can_add,
                    can_update: p.can_update,
                    can_remove: p.can_remove,
                },
            ]),
        ),
    });

    const selectRole = (role: RoleGrid) => {
        setData({
            role_id: role.role_id,
            pages: Object.fromEntries(
                role.pages.map((p) => [
                    p.page_id,
                    {
                        can_read: p.can_read,
                        can_add: p.can_add,
                        can_update: p.can_update,
                        can_remove: p.can_remove,
                    },
                ]),
            ),
        });
    };

    const toggle = (pageId: number, action: keyof Actions) => {
        setData('pages', {
            ...data.pages,
            [pageId]: {
                ...data.pages[pageId],
                [action]: !data.pages[pageId]?.[action],
            },
        });
    };

    const currentRole = grid.find((r) => r.role_id === data.role_id);

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Page Permissions" />

            <Nav />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Page Permissions</h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Control which actions each role can perform on every page. Changes take
                            effect on the next request.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => put('/page-permissions')}
                        disabled={processing || grid.length === 0}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 disabled:opacity-25 focus:outline-none focus:ring ring-red-300 transition ease-in-out duration-150"
                    >
                        <Save size={16} aria-hidden="true" />
                        {processing ? 'Saving…' : 'Save'}
                    </button>
                </div>

                <Flash status={status} error={error} />

                {grid.length === 0 && (
                    <div className="px-6 py-12 bg-white shadow sm:rounded-md text-center">
                        <p className="text-gray-500">No roles yet. Add one on Roles first.</p>
                    </div>
                )}

                {grid.length > 0 && (
                    <>
                                         
                        <div className="flex gap-2 mb-4 flex-wrap">
                            {grid.map((role) => (
                                <button
                                    key={role.role_id}
                                    type="button"
                                    onClick={() => selectRole(role)}
                                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition ease-in-out duration-150 ${
                                        data.role_id === role.role_id
                                            ? 'bg-red-600 text-white'
                                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    {role.role_name}
                                </button>
                            ))}
                        </div>

                        <div className="bg-white shadow overflow-hidden sm:rounded-md">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Page
                                        </th>
                                        {(['can_read', 'can_add', 'can_update', 'can_remove'] as const).map(
                                            (action) => (
                                                <th
                                                    key={action}
                                                    className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    {action.replace('can_', '')}
                                                </th>
                                            ),
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {(currentRole?.pages ?? []).map((page) => (
                                        <tr key={page.page_id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                {page.page_name}
                                            </td>
                                            {(
                                                ['can_read', 'can_add', 'can_update', 'can_remove'] as const
                                            ).map((action) => (
                                                <td key={action} className="px-4 py-4 text-center">
                                                    <input
                                                        type="checkbox"
                                                        aria-label={`${action} for ${page.page_name}`}
                                                        checked={data.pages[page.page_id]?.[action] ?? false}
                                                        onChange={() => toggle(page.page_id, action)}
                                                        className="size-4 rounded border-gray-300 text-red-600 focus:ring-red-500 cursor-pointer"
                                                    />
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
