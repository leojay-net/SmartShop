'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { EnvelopeIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { authApi } from '@/services/api';
import Link from 'next/link';
import toast from 'react-hot-toast';

function EmailVerificationContent() {
    const searchParams = useSearchParams();
    const [email, setEmail] = useState('');
    const [resendLoading, setResendLoading] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    useEffect(() => {
        const emailParam = searchParams.get('email');
        if (emailParam) {
            setEmail(decodeURIComponent(emailParam));
        }
    }, [searchParams]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (resendCooldown > 0) {
            interval = setInterval(() => {
                setResendCooldown((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [resendCooldown]);

    const handleResendEmail = async () => {
        if (!email) {
            toast.error('Email address not found. Please try signing up again.');
            return;
        }

        setResendLoading(true);
        try {
            const response = await authApi.resendVerificationEmail(email);
            if (response.success) {
                toast.success('Verification email sent! Please check your inbox.');
                setResendCooldown(60); // 60 second cooldown
            } else {
                toast.error(response.message);
            }
        } catch (error) {
            toast.error('Failed to resend verification email. Please try again.');
        } finally {
            setResendLoading(false);
        }
    };

    const maskedEmail = email ? email.replace(/(.{2})(.*)(@.*)/, '$1***$3') : '';

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-gray-100">
                    <div className="text-center">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 mb-6">
                            <EnvelopeIcon className="h-8 w-8 text-blue-600" />
                        </div>

                        <h2 className="text-2xl font-bold text-gray-900 mb-4">
                            Check Your Email
                        </h2>

                        <p className="text-gray-600 mb-6">
                            We&apos;ve sent a verification link to{' '}
                            <span className="font-medium text-gray-900">{maskedEmail}</span>
                        </p>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                            <h3 className="text-sm font-medium text-blue-900 mb-2">
                                What&apos;s next?
                            </h3>
                            <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                                <li>Check your email inbox (and spam folder)</li>
                                <li>Click the verification link in the email</li>
                                <li>You&apos;ll be redirected to the marketplace</li>
                            </ol>
                        </div>

                        <div className="space-y-4">
                            <button
                                onClick={handleResendEmail}
                                disabled={resendLoading || resendCooldown > 0}
                                className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                            >
                                {resendLoading ? (
                                    <>
                                        <ArrowPathIcon className="w-4 h-4 mr-2 animate-spin" />
                                        Sending...
                                    </>
                                ) : resendCooldown > 0 ? (
                                    `Resend available in ${resendCooldown}s`
                                ) : (
                                    'Resend verification email'
                                )}
                            </button>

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
                                    Try Different Email
                                </Link>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-200">
                            <p className="text-xs text-gray-500 text-center">
                                Didn&apos;t receive the email? Check your spam folder or contact support if you continue to have issues.
                            </p>
                        </div>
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
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 mb-6">
                            <EnvelopeIcon className="h-8 w-8 text-blue-600" />
                        </div>
                        <div className="animate-pulse">
                            <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
                            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                            <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function EmailVerificationSentPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <EmailVerificationContent />
        </Suspense>
    );
}
