'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import WalletLogin from '@/components/auth/WalletLogin';
import { useWalletAuthState } from '@/services/walletAuth';
import Navigation from '@/components/layout/Navigation';

export default function LoginPage() {
    const router = useRouter();
    const { isAuthenticated, ready } = useWalletAuthState();

    // Only redirect if wallet auth is ready and user is authenticated
    useEffect(() => {
        if (ready && isAuthenticated) {
            router.push('/');
        }
    }, [ready, isAuthenticated, router]);

    const handleSuccess = (user: any) => {
        console.log('Authentication successful:', user);
        router.push('/');
    };

    const handleError = (error: string) => {
        console.error('Authentication error:', error);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navigation />
            <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Welcome to ChatShop AI
                        </h1>
                        <p className="mt-2 text-gray-600">
                            Connect your wallet to start shopping with AI
                        </p>
                    </div>
                    <WalletLogin
                        onSuccess={handleSuccess}
                        onError={handleError}
                    />
                </div>
            </div>
        </div>
    );
}
