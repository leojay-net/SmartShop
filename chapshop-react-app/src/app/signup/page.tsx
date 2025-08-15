'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import SignupForm from '@/components/forms/SignupForm';

export default function SignupPage() {
    const [mounted, setMounted] = useState(false);
    const { isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted && isAuthenticated) {
            console.log('User is already authenticated, redirecting to marketplace');
            router.push('/marketplace');
        }
    }, [mounted, isAuthenticated, router]);

    if (!mounted) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
                    <div className="text-center">
                        <div className="w-12 h-12 mx-auto bg-gray-200 rounded-lg animate-pulse mb-4"></div>
                        <div className="h-8 bg-gray-200 rounded animate-pulse mb-4"></div>
                        <div className="space-y-3">
                            <div className="h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                            <div className="h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                            <div className="h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (isAuthenticated) {
        return null; // Will redirect
    }

    return <SignupForm variant="page" />;
}
