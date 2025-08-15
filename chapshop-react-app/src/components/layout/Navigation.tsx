"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import SearchBar from '@/components/marketplace/SearchBar';
import { useAuth } from '@/hooks/useAuth';
import { useWalletAuthState, useWalletAuth } from '@/services/walletAuth';
import { useCartStore } from '@/store/cartStore';
import { useOrderStore } from '@/store/orderStore';
import { motion } from 'framer-motion';
import {
    HomeIcon,
    ShoppingCartIcon,
    UserIcon,
    ArrowRightOnRectangleIcon,
    Bars3Icon,
    XMarkIcon,
    RectangleGroupIcon,
    DocumentTextIcon,
    WalletIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';
import { useState } from 'react';

interface NavigationProps {
    variant?: 'home' | 'app';
}

const Navigation: React.FC<NavigationProps> = ({ variant = 'home' }) => {
    const { isAuthenticated, logout, user } = useAuth();
    const { isAuthenticated: isWalletAuthenticated, address, isConnected } = useWalletAuthState();
    const { disconnectWallet } = useWalletAuth();
    const { getTotalItems, toggleCart } = useCartStore();
    const { walletAddress, nftReceipts } = useOrderStore();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Use wallet auth state as primary
    const userAuthenticated = isWalletAuthenticated || isAuthenticated;
    const walletAddr = address || walletAddress;

    const handleSignOut = async () => {
        if (isWalletAuthenticated) {
            await disconnectWallet();
        } else {
            logout();
        }
    };

    const formatAddress = (addr: string) => {
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };

    const cartItemCount = getTotalItems();

    const homeNavItems = [
        { name: 'Home', href: '/' },
        { name: 'Marketplace', href: '/marketplace' },
        { name: 'Features', href: '#features' },
        { name: 'About SmartShop', href: '#about' },
    ];

    const appNavItems = [
        { name: 'Chat', href: '/chat', icon: HomeIcon },
        { name: 'Marketplace', href: '/marketplace', icon: RectangleGroupIcon },
        { name: 'Orders', href: '/orders', icon: DocumentTextIcon },
        { name: 'Profile', href: '/profile', icon: UserIcon },
    ];

    return (
        <motion.header
            className="bg-white shadow-sm border-b border-gray-200"
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center space-x-3">
                        <div className="relative w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                            <Image
                                src="/Chatshop Icon/3d-render-talk-chat-bubbles-comment-app-icon 3.png"
                                alt="SmartShop Icon"
                                fill
                                className="object-contain"
                            />
                        </div>
                        <span className="text-xl font-bold text-gray-900 ml-2">SmartShop</span>
                    </Link>

                    {/* Desktop search (hidden on small screens) */}
                    <div className="hidden md:flex md:flex-1 md:justify-center px-4">
                        <div className="w-full max-w-2xl">
                            <SearchBar onSearch={(q: string) => window.location.href = `/marketplace?search=${encodeURIComponent(q)}`} />
                        </div>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:block">
                        {variant === 'home' ? (
                            <nav className="flex items-center space-x-8">
                                {homeNavItems.map((item) => (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className="text-gray-700 hover:text-blue-600 transition-colors duration-200"
                                    >
                                        {item.name}
                                    </Link>
                                ))}

                                {/* Cart Icon - Available without auth */}
                                <div className="relative">
                                    <button
                                        onClick={toggleCart}
                                        className="flex items-center text-gray-700 hover:text-blue-600 transition-colors duration-200"
                                    >
                                        <ShoppingCartIcon className="w-5 h-5" />
                                        {cartItemCount > 0 && (
                                            <motion.span
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium"
                                            >
                                                {cartItemCount > 99 ? '99+' : cartItemCount}
                                            </motion.span>
                                        )}
                                    </button>
                                </div>

                                {!userAuthenticated ? (
                                    <Link
                                        href="/login"
                                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2"
                                    >
                                        <WalletIcon className="w-4 h-4" />
                                        <span>Connect Wallet</span>
                                    </Link>
                                ) : (
                                    <div className="flex items-center space-x-4">
                                        {walletAddr && (
                                            <div className="flex items-center space-x-2 bg-green-50 text-green-700 px-3 py-1 rounded-full border border-green-200">
                                                <CheckCircleIcon className="w-4 h-4" />
                                                <span className="text-sm font-medium">
                                                    {formatAddress(walletAddr)}
                                                </span>
                                            </div>
                                        )}
                                        <button
                                            onClick={handleSignOut}
                                            className="flex items-center space-x-1 text-gray-700 hover:text-red-600 transition-colors duration-200"
                                        >
                                            <ArrowRightOnRectangleIcon className="w-5 h-5" />
                                            <span>Disconnect</span>
                                        </button>
                                    </div>
                                )}
                            </nav>
                        ) : (
                            <nav className="flex items-center space-x-6">
                                {appNavItems.map((item) => (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition-colors duration-200"
                                    >
                                        <item.icon className="w-5 h-5" />
                                    </Link>
                                ))}

                                {/* Cart Icon with Badge */}
                                <div className="relative">
                                    <button
                                        onClick={toggleCart}
                                        className="flex items-center text-gray-700 hover:text-blue-600 transition-colors duration-200"
                                    >
                                        <ShoppingCartIcon className="w-5 h-5" />
                                        {cartItemCount > 0 && (
                                            <motion.span
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium"
                                            >
                                                {cartItemCount > 99 ? '99+' : cartItemCount}
                                            </motion.span>
                                        )}
                                    </button>
                                </div>

                                {/* Blockchain Status Indicator */}
                                {walletAddress && (
                                    <div className="flex items-center space-x-1 text-green-600">
                                        <WalletIcon className="w-4 h-4" />
                                        {nftReceipts.length > 0 && (
                                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                                                {nftReceipts.length} NFT{nftReceipts.length !== 1 ? 's' : ''}
                                            </span>
                                        )}
                                    </div>
                                )}

                                {isAuthenticated && (
                                    <button
                                        onClick={logout}
                                        className="flex items-center space-x-1 text-gray-700 hover:text-red-600 transition-colors duration-200"
                                    >
                                        <ArrowRightOnRectangleIcon className="w-5 h-5" />
                                    </button>
                                )}
                            </nav>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden">
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="text-gray-700 hover:text-blue-600 transition-colors duration-200"
                        >
                            {isMobileMenuOpen ? (
                                <XMarkIcon className="w-6 h-6" />
                            ) : (
                                <Bars3Icon className="w-6 h-6" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Navigation */}
                {isMobileMenuOpen && (
                    <motion.div
                        className="md:hidden"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t">
                            {variant === 'home' ? (
                                <>
                                    {homeNavItems.map((item) => (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className="block px-3 py-2 text-gray-700 hover:text-blue-600 transition-colors duration-200"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            {item.name}
                                        </Link>
                                    ))}
                                    {!userAuthenticated && (
                                        <Link
                                            href="/login"
                                            className="block px-3 py-2 text-blue-600 font-medium flex items-center space-x-2"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            <WalletIcon className="w-4 h-4" />
                                            <span>Connect Wallet</span>
                                        </Link>
                                    )}
                                </>
                            ) : (
                                <>
                                    {appNavItems.map((item) => (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className="flex items-center space-x-3 px-3 py-2 text-gray-700 hover:text-blue-600 transition-colors duration-200"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            <item.icon className="w-5 h-5" />
                                            <span>{item.name}</span>
                                        </Link>
                                    ))}

                                    {/* Mobile Cart Button */}
                                    <button
                                        onClick={() => {
                                            toggleCart();
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="flex items-center space-x-3 w-full px-3 py-2 text-left text-gray-700 hover:text-blue-600 transition-colors duration-200"
                                    >
                                        <div className="relative">
                                            <ShoppingCartIcon className="w-5 h-5" />
                                            {cartItemCount > 0 && (
                                                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-medium">
                                                    {cartItemCount > 9 ? '9+' : cartItemCount}
                                                </span>
                                            )}
                                        </div>
                                        <span>Cart ({cartItemCount})</span>
                                    </button>

                                    {userAuthenticated && (
                                        <>
                                            {walletAddr && (
                                                <div className="px-3 py-2 bg-green-50 text-green-700 rounded-lg mx-3 flex items-center space-x-2">
                                                    <CheckCircleIcon className="w-4 h-4" />
                                                    <span className="text-sm font-medium">
                                                        {formatAddress(walletAddr)}
                                                    </span>
                                                </div>
                                            )}
                                            <button
                                                onClick={() => {
                                                    handleSignOut();
                                                    setIsMobileMenuOpen(false);
                                                }}
                                                className="flex items-center space-x-3 w-full px-3 py-2 text-left text-red-600 hover:text-red-700 transition-colors duration-200"
                                            >
                                                <ArrowRightOnRectangleIcon className="w-5 h-5" />
                                                <span>Disconnect Wallet</span>
                                            </button>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </div>
        </motion.header>
    );
};

export default Navigation;
