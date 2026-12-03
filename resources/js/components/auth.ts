import { usePage } from '@inertiajs/react';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
}

export interface NavPage {
    name: string;
    route_path: string;
    icon: string;
    can_add: boolean;
    can_update: boolean;
    can_remove: boolean;
}

                                                                
export interface SharedProps {
    name: string;
    status: string | null;
    error: string | null;
    auth: {
        user: AuthUser | null;
        abilities: string[];
        roles: string[];
        nav: NavPage[];
        unread_message_count: number;
    };
}

export function useAbilities(): string[] {
    return (usePage().props as unknown as SharedProps).auth.abilities;
}

export function useCan() {
    const abilities = useAbilities();
    return (ability: string) => abilities.includes(ability);
}

export function useAuthUser(): AuthUser | null {
    return (usePage().props as unknown as SharedProps).auth.user;
}

export function useRoles(): string[] {
    return (usePage().props as unknown as SharedProps).auth.roles;
}

                                                                
export function useNav(): NavPage[] {
    return (usePage().props as unknown as SharedProps).auth.nav;
}

export function useUnreadMessageCount(): number {
    return (usePage().props as unknown as SharedProps).auth.unread_message_count;
}
