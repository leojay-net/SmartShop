'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/services/api';
import { CheckCircleIcon, XCircleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('');
    const [resendLoading, setResendLoading] = useState(false);
    const [showResendButton, setShowResendButton] = useState(false);

    useEffect(() => {
        const key = searchParams.get('key');
        if (!key) {
            setStatus('error');
            setMessage('Invalid verification link. Missing verification key.');
            setShowResendButton(true);
            return;
        }

        verifyEmail(key);
    }, [searchParams]);

    const verifyEmail = async (key: string) => {
        try {
            const response = await authApi.verifyEmail(key);
            if (response.success) {
                setStatus('success');
                setMessage(response.message);
                // Redirect to marketplace after 3 seconds
                setTimeout(() => {
                    router.push('/marketplace');
                }, 3000);
            } else {
                setStatus('error');
                setMessage(response.message);
                setShowResendButton(true);
            }
        } catch (error) {
            setStatus('error');
            setMessage('An unexpected error occurred. Please try again.');
            setShowResendButton(true);
        }
    };

    const handleResendEmail = async () => {
        const email = searchParams.get('email');
        if (!email) {
            setMessage('Email address not found. Please try signing up again.');
            return;
        }

        setResendLoading(true);
        try {
            const response = await authApi.resendVerificationEmail(email);
            if (response.success) {
                setMessage('Verification email sent! Please check your inbox.');
                setShowResendButton(false);
            } else {
                setMessage(response.message);
            }
        } catch (error) {
            setMessage('Failed to resend verification email. Please try again.');
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-gray-100">
                    <div className="text-center">
                        {status === 'loading' && (
                            <>
                                <ArrowPathIcon className="mx-auto h-16 w-16 text-blue-500 animate-spin" />
                                <h2 className="mt-4 text-2xl font-bold text-gray-900">
                                    Verifying Your Email
                                </h2>
                                <p className="mt-2 text-gray-600">
                                    Please wait while we verify your email address...
                                </p>
                            </>
                        )}

                        {status === 'success' && (
                            <>
                                <CheckCircleIcon className="mx-auto h-16 w-16 text-green-500" />
                                <h2 className="mt-4 text-2xl font-bold text-gray-900">
                                    Email Verified Successfully!
                                </h2>
                                <p className="mt-2 text-gray-600">
                                    {message}
                                </p>
                                <p className="mt-4 text-sm text-gray-500">
                                    Redirecting you to the marketplace in 3 seconds...
                                </p>
                                <div className="mt-6">
                                    <Link
                                        href="/marketplace"
                                        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                                    >
                                        Continue to Marketplace
                                    </Link>
                                </div>
                            </>
                        )}

                        {status === 'error' && (
                            <>
                                <XCircleIcon className="mx-auto h-16 w-16 text-red-500" />
                                <h2 className="mt-4 text-2xl font-bold text-gray-900">
                                    Verification Failed
                                </h2>
                                <p className="mt-2 text-gray-600">
                                    {message}
                                </p>

                                <div className="mt-6 space-y-4">
                                    {showResendButton && (
                                        <button
                                            onClick={handleResendEmail}
                                            disabled={resendLoading}
                                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                                        >
                                            {resendLoading ? (
                                                <>
                                                    <ArrowPathIcon className="w-4 h-4 mr-2 animate-spin" />
                                                    Sending...
                                                </>
                                            ) : (
                                                'Resend Verification Email'
                                            )}
                                        </button>
                                    )}

                                    <div className="text-center space-y-2">
                                        <Link
                                            href="/login"
                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                        >
                                            Back to Login
                                        </Link>
                                        <span className="text-gray-400 text-sm mx-2">|</span>
                                        <Link
                                            href="/signup"
                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                        >
                                            Sign Up Again
                                        </Link>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function LoadingFallback() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-gray-100">
                    <div className="text-center">
                        <ArrowPathIcon className="mx-auto h-16 w-16 text-blue-500 animate-spin" />
                        <h2 className="mt-4 text-2xl font-bold text-gray-900">
                            Loading...
                        </h2>
                        <p className="mt-2 text-gray-600">
                            Please wait while we load the verification page...
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <VerifyEmailContent />
        </Suspense>
    );
}
