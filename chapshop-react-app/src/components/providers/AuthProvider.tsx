'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
    const { checkAuth, initialized } = useAuthStore();

    useEffect(() => {
        if (!initialized) {
            checkAuth();
        }
    }, [checkAuth, initialized]);

    return <>{children}</>;
}
