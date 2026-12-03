import { Head } from '@inertiajs/react';
import { Activity as ActivityIcon } from 'lucide-react';

import { Nav } from '../../components/nav';

interface ActivityRecord {
    id: number;
    log_name: string | null;
    description: string;
    subject_type: string | null;
    subject_id: string | null;
    causer_type: string | null;
    causer_id: string | null;
    event: string | null;
    attribute_changes: Record<string, { old: unknown; new: unknown }> | null;
    properties: Record<string, unknown> | null;
    created_at: string;
}

interface Props {
    activities: ActivityRecord[];
    causers: Record<string, string>;
}

const eventStyles: Record<string, string> = {
    created: 'bg-green-100 text-green-700',
    updated: 'bg-amber-100 text-amber-700',
    deleted: 'bg-red-100 text-red-700',
    exported: 'bg-indigo-100 text-indigo-700',
    login: 'bg-blue-100 text-blue-700',
    logout: 'bg-gray-100 text-gray-600',
    failed: 'bg-red-100 text-red-700',
    permissions: 'bg-purple-100 text-purple-700',
};

                                                                                                         
function subjectLabel(type: string | null, id: string | null): string | null {
    if (!type || !id) {
        return null;
    }

    return `${type.split('\\').pop()} #${id}`;
}

function changedFields(changes: ActivityRecord['attribute_changes']): string[] {
    return changes ? Object.keys(changes) : [];
}

export default function Index({ activities, causers }: Props) {
    return (
        <div className="min-h-screen bg-gray-50">
            <Head title="Activity" />

            <Nav />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">Activity</h1>
                    <p className="mt-1 text-sm text-gray-500">The 100 most recent recorded actions</p>
                </div>

                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                    <ul className="divide-y divide-gray-200">
                        {activities.map((activity) => (
                            <li key={activity.id} className="px-6 py-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <ActivityIcon size={15} aria-hidden="true" className="text-gray-400" />
                                            <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                                            {activity.event && (
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                                        eventStyles[activity.event] ?? 'bg-gray-100 text-gray-600'
                                                    }`}
                                                >
                                                    {activity.event}
                                                </span>
                                            )}
                                            {activity.log_name && activity.log_name !== 'default' && (
                                                <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
                                                    {activity.log_name}
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {activity.causer_id
                                                ? (causers[activity.causer_id] ?? 'Unknown user')
                                                : 'Guest'}
                                            {subjectLabel(activity.subject_type, activity.subject_id) &&
                                                ` · ${subjectLabel(activity.subject_type, activity.subject_id)}`}
                                            {changedFields(activity.attribute_changes).length > 0 &&
                                                ` · changed: ${changedFields(activity.attribute_changes).join(', ')}`}
                                        </p>
                                    </div>

                                    <time
                                        dateTime={activity.created_at}
                                        className="shrink-0 text-xs text-gray-400 whitespace-nowrap"
                                    >
                                        {new Date(activity.created_at).toLocaleString()}
                                    </time>
                                </div>
                            </li>
                        ))}
                    </ul>

                    {activities.length === 0 && (
                        <div className="px-6 py-12 text-center">
                            <p className="text-gray-500">Nothing recorded yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
