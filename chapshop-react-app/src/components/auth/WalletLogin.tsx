'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useWalletAuth } from '@/services/walletAuth';
import { WalletIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface WalletLoginProps {
    onSuccess?: (user: any) => void;
    onError?: (error: string) => void;
}

export default function WalletLogin({ onSuccess, onError }: WalletLoginProps) {
    const [isConnecting, setIsConnecting] = useState(false);
    const [isAuthenticating, setIsAuthenticating] = useState(false);
    const [step, setStep] = useState<'connect' | 'sign' | 'success'>('connect');
    const [error, setError] = useState<string>('');

    const {
        connectWallet,
        authenticateWithSignature,
        isConnected,
        address,
        authenticated,
        ready
    } = useWalletAuth();

    // Show loading until Privy is ready
    if (!ready) {
        return (
            <div className="max-w-md mx-auto">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="text-center">
                        <LoadingSpinner size="lg" className="mx-auto mb-4" />
                        <p className="text-gray-600">Initializing wallet connection...</p>
                    </div>
                </div>
            </div>
        );
    }

    const handleConnect = async () => {
        if (isConnecting) return;

        setIsConnecting(true);
        setError('');

        try {
            const result = await connectWallet();

            if (result.success) {
                setStep('sign');
                // Automatically proceed to signature step
                await handleSignMessage();
            } else {
                setError(result.error || 'Failed to connect wallet');
                onError?.(result.error || 'Failed to connect wallet');
            }
        } catch (err: any) {
            const errorMsg = err.message || 'Failed to connect wallet';
            setError(errorMsg);
            onError?.(errorMsg);
        } finally {
            setIsConnecting(false);
        }
    };

    const handleSignMessage = async () => {
        if (isAuthenticating) return;

        setIsAuthenticating(true);
        setError('');

        try {
            const result = await authenticateWithSignature();

            if (result.success) {
                setStep('success');
                onSuccess?.(result.user);
            } else {
                setError(result.error || 'Authentication failed');
                onError?.(result.error || 'Authentication failed');
                setStep('connect'); // Go back to connect step
            }
        } catch (err: any) {
            const errorMsg = err.message || 'Authentication failed';
            setError(errorMsg);
            onError?.(errorMsg);
            setStep('connect');
        } finally {
            setIsAuthenticating(false);
        }
    };

    const formatAddress = (addr: string) => {
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };

    if (step === 'success') {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center p-8"
            >
                <CheckCircleIcon className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    Wallet Connected Successfully!
                </h3>
                <p className="text-gray-600 mb-4">
                    You are now authenticated with {address && formatAddress(address)}
                </p>
            </motion.div>
        );
    }

    return (
        <div className="max-w-md mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="p-4 bg-blue-100 rounded-full">
                            <WalletIcon className="h-8 w-8 text-blue-600" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Connect Your Wallet
                    </h2>
                    <p className="text-gray-600">
                        Use your crypto wallet to securely access ChatShop AI
                    </p>
                </div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start"
                    >
                        <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mt-0.5 mr-3 flex-shrink-0" />
                        <span className="text-red-700 text-sm">{error}</span>
                    </motion.div>
                )}

                {step === 'connect' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-4"
                    >
                        <button
                            onClick={handleConnect}
                            disabled={isConnecting}
                            className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
                        >
                            {isConnecting ? (
                                <>
                                    <LoadingSpinner size="sm" className="mr-2" />
                                    Connecting Wallet...
                                </>
                            ) : (
                                <>
                                    <WalletIcon className="h-5 w-5 mr-2" />
                                    Connect Wallet
                                </>
                            )}
                        </button>

                        <div className="text-center">
                            <p className="text-sm text-gray-500">
                                Supported wallets: MetaMask, Coinbase Wallet, WalletConnect, Rainbow
                            </p>
                        </div>
                    </motion.div>
                )}

                {step === 'sign' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center space-y-4"
                    >
                        <div className="p-6 bg-blue-50 rounded-lg">
                            <p className="text-blue-900 font-medium mb-2">
                                Wallet Connected: {address && formatAddress(address)}
                            </p>
                            <p className="text-blue-700 text-sm">
                                Please sign the message in your wallet to complete authentication
                            </p>
                        </div>

                        <button
                            onClick={handleSignMessage}
                            disabled={isAuthenticating}
                            className="w-full bg-green-600 text-white py-4 px-6 rounded-xl font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
                        >
                            {isAuthenticating ? (
                                <>
                                    <LoadingSpinner size="sm" className="mr-2" />
                                    Signing Message...
                                </>
                            ) : (
                                'Sign Authentication Message'
                            )}
                        </button>

                        <p className="text-xs text-gray-500">
                            This signature is free and will not trigger any blockchain transaction
                        </p>
                    </motion.div>
                )}

                <div className="mt-8 pt-6 border-t border-gray-200">
                    <div className="text-center">
                        <h4 className="font-semibold text-gray-900 mb-2">Why Wallet Authentication?</h4>
                        <ul className="text-sm text-gray-600 space-y-1">
                            <li>• No passwords to remember</li>
                            <li>• Enhanced security with cryptographic signatures</li>
                            <li>• Direct access to blockchain features</li>
                            <li>• Own your digital identity</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
