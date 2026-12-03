import type { Auth } from '@/types/auth';
import type Echo from 'laravel-echo';
import type Pusher from 'pusher-js';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}

declare global {
    interface Window {
        Echo: Echo;
        Pusher: typeof Pusher;
    }
}
