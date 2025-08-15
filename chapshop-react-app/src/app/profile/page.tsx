'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAIStore } from '@/store/aiStore';
import { useOrderStore } from '@/store/orderStore';
import { useAuth } from '@/hooks/useAuth';
import Navigation from '@/components/layout/Navigation';
import {
    SparklesIcon,
    UserIcon,
    CogIcon,
    ShieldCheckIcon,
    DocumentTextIcon,
    WalletIcon,
    ChartBarIcon,
    HeartIcon,
    EnvelopeIcon
} from '@heroicons/react/24/outline';

export default function ProfilePage() {
    const { user } = useAuth();
    const { preferences, updatePreferences, availableAgents, activeAgent, setActiveAgent } = useAIStore();
    const { orders, walletAddress, connectWallet, nftReceipts } = useOrderStore();
    const [activeTab, setActiveTab] = useState('profile');

    const tabs = [
        { id: 'profile', label: 'Profile', icon: UserIcon },
        { id: 'preferences', label: 'AI Preferences', icon: SparklesIcon },
        { id: 'agents', label: 'AI Agents', icon: UserIcon },
        { id: 'blockchain', label: 'Blockchain', icon: WalletIcon },
        { id: 'analytics', label: 'Analytics', icon: ChartBarIcon },
    ];

    const handlePreferenceChange = (key: keyof typeof preferences, value: any) => {
        updatePreferences({ [key]: value });
    };

    const getOrderStats = () => {
        const totalOrders = orders.length;
        const totalSpent = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const cryptoOrders = orders.filter(order => order.paymentMethod === 'crypto').length;

        return { totalOrders, totalSpent, cryptoOrders };
    };

    const { totalOrders, totalSpent, cryptoOrders } = getOrderStats();

    return (
        <div className="min-h-screen bg-gray-50">
            <Navigation variant="app" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Profile & Settings</h1>
                    <p className="text-gray-600 mt-2">
                        Customize your AI shopping experience and manage your blockchain assets
                    </p>
                </div>

                <div className="grid lg:grid-cols-4 gap-8">
                    {/* Sidebar Navigation */}
                    <div className="lg:col-span-1">
                        <nav className="space-y-2">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === tab.id
                                            ? 'bg-blue-600 text-white'
                                            : 'text-gray-700 hover:bg-gray-100'
                                        }`}
                                >
                                    <tab.icon className="h-5 w-5" />
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </nav>

                        {/* Quick Stats */}
                        <div className="mt-8 bg-white rounded-lg p-4 shadow-sm">
                            <h3 className="font-medium text-gray-900 mb-3">Quick Stats</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Total Orders</span>
                                    <span className="font-medium">{totalOrders}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Total Spent</span>
                                    <span className="font-medium">${totalSpent.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">NFT Receipts</span>
                                    <span className="font-medium">{nftReceipts.length}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-3">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                                className="bg-white rounded-lg shadow-sm p-6"
                            >
                                {activeTab === 'profile' && (
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 mb-6">Profile Information</h2>

                                        {/* User Info */}
                                        <div className="flex items-center space-x-6 mb-8">
                                            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center">
                                                <UserIcon className="w-10 h-10 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold text-gray-900">
                                                    {user?.first_name || 'User'} {user?.last_name || ''}
                                                </h3>
                                                <div className="flex items-center space-x-2 text-gray-600">
                                                    <EnvelopeIcon className="h-4 w-4" />
                                                    <span>{user?.email}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Account Details */}
                                        <div className="grid md:grid-cols-2 gap-6">
                                            <div className="border border-gray-200 rounded-lg p-4">
                                                <h4 className="font-medium text-gray-900 mb-3">Account Information</h4>
                                                <div className="space-y-3">
                                                    <div>
                                                        <span className="block text-sm text-gray-600">Email</span>
                                                        <span className="font-medium">{user?.email}</span>
                                                    </div>
                                                    <div>
                                                        <span className="block text-sm text-gray-600">Member Since</span>
                                                        <span className="font-medium">
                                                            {user?.date_joined ? new Date(user.date_joined).toLocaleDateString() : 'N/A'}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="block text-sm text-gray-600">Verification Status</span>
                                                        <span className={`inline-flex items-center space-x-1 ${user?.is_verified ? 'text-green-600' : 'text-yellow-600'}`}>
                                                            <ShieldCheckIcon className="h-4 w-4" />
                                                            <span>{user?.is_verified ? 'Verified' : 'Pending'}</span>
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="border border-gray-200 rounded-lg p-4">
                                                <h4 className="font-medium text-gray-900 mb-3">Shopping Summary</h4>
                                                <div className="space-y-3">
                                                    <div>
                                                        <span className="block text-sm text-gray-600">Total Orders</span>
                                                        <span className="font-medium">{totalOrders}</span>
                                                    </div>
                                                    <div>
                                                        <span className="block text-sm text-gray-600">Total Spent</span>
                                                        <span className="font-medium">${totalSpent.toFixed(2)}</span>
                                                    </div>
                                                    <div>
                                                        <span className="block text-sm text-gray-600">Crypto Orders</span>
                                                        <span className="font-medium">{cryptoOrders}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'preferences' && (
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 mb-6">AI Shopping Preferences</h2>

                                        {/* Price Range */}
                                        <div className="mb-6">
                                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                                Price Range Preference
                                            </label>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-xs text-gray-600 mb-1">Minimum</label>
                                                    <input
                                                        type="number"
                                                        value={preferences.priceRange.min}
                                                        onChange={(e) => handlePreferenceChange('priceRange', {
                                                            ...preferences.priceRange,
                                                            min: parseInt(e.target.value) || 0
                                                        })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs text-gray-600 mb-1">Maximum</label>
                                                    <input
                                                        type="number"
                                                        value={preferences.priceRange.max}
                                                        onChange={(e) => handlePreferenceChange('priceRange', {
                                                            ...preferences.priceRange,
                                                            max: parseInt(e.target.value) || 1000
                                                        })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Categories */}
                                        <div className="mb-6">
                                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                                Favorite Categories
                                            </label>
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                                {['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Books', 'Beauty', 'Automotive', 'Health'].map((category) => (
                                                    <label key={category} className="flex items-center space-x-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={preferences.categories.includes(category)}
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    handlePreferenceChange('categories', [...preferences.categories, category]);
                                                                } else {
                                                                    handlePreferenceChange('categories', preferences.categories.filter(c => c !== category));
                                                                }
                                                            }}
                                                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                        />
                                                        <span className="text-sm text-gray-700">{category}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Colors */}
                                        <div className="mb-6">
                                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                                Preferred Colors
                                            </label>
                                            <div className="flex flex-wrap gap-2">
                                                {['Black', 'White', 'Blue', 'Red', 'Green', 'Yellow', 'Purple', 'Pink'].map((color) => (
                                                    <button
                                                        key={color}
                                                        onClick={() => {
                                                            if (preferences.colors.includes(color)) {
                                                                handlePreferenceChange('colors', preferences.colors.filter(c => c !== color));
                                                            } else {
                                                                handlePreferenceChange('colors', [...preferences.colors, color]);
                                                            }
                                                        }}
                                                        className={`px-3 py-1 rounded-full text-sm border transition-colors ${preferences.colors.includes(color)
                                                                ? 'bg-blue-600 text-white border-blue-600'
                                                                : 'text-gray-700 border-gray-300 hover:border-gray-400'
                                                            }`}
                                                    >
                                                        {color}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'agents' && (
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 mb-6">AI Shopping Agents</h2>

                                        <div className="grid md:grid-cols-2 gap-4">
                                            {availableAgents.map((agent) => (
                                                <div
                                                    key={agent.id}
                                                    className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${activeAgent?.id === agent.id
                                                            ? 'border-blue-500 bg-blue-50'
                                                            : 'border-gray-200 hover:border-gray-300'
                                                        }`}
                                                    onClick={() => setActiveAgent(agent)}
                                                >
                                                    <div className="flex items-center space-x-3 mb-3">
                                                        <img
                                                            src={agent.avatar}
                                                            alt={agent.name}
                                                            className="w-12 h-12 rounded-full object-cover"
                                                        />
                                                        <div>
                                                            <h3 className="font-medium text-gray-900">{agent.name}</h3>
                                                            <p className="text-sm text-blue-600">{agent.specialty}</p>
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-gray-600">{agent.description}</p>
                                                    {activeAgent?.id === agent.id && (
                                                        <div className="mt-3 flex items-center space-x-2 text-blue-600">
                                                            <SparklesIcon className="h-4 w-4" />
                                                            <span className="text-sm font-medium">Active Agent</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'blockchain' && (
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 mb-6">Blockchain & NFTs</h2>

                                        {/* Wallet Connection */}
                                        <div className="border border-gray-200 rounded-lg p-4 mb-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center space-x-3">
                                                    <WalletIcon className="h-6 w-6 text-blue-600" />
                                                    <div>
                                                        <h3 className="font-medium text-gray-900">Wallet Connection</h3>
                                                        <p className="text-sm text-gray-600">Connect your wallet for crypto payments and NFT receipts</p>
                                                    </div>
                                                </div>
                                                {walletAddress ? (
                                                    <div className="flex items-center space-x-2 text-green-600">
                                                        <ShieldCheckIcon className="h-5 w-5" />
                                                        <span className="text-sm font-medium">Connected</span>
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={connectWallet}
                                                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                                                    >
                                                        Connect Wallet
                                                    </button>
                                                )}
                                            </div>

                                            {walletAddress && (
                                                <div className="bg-gray-50 rounded-lg p-3">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm text-gray-600">Address:</span>
                                                        <span className="font-mono text-sm text-gray-900">
                                                            {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* NFT Receipts */}
                                        <div className="border border-gray-200 rounded-lg p-4">
                                            <div className="flex items-center space-x-3 mb-4">
                                                <DocumentTextIcon className="h-6 w-6 text-purple-600" />
                                                <div>
                                                    <h3 className="font-medium text-gray-900">NFT Receipts</h3>
                                                    <p className="text-sm text-gray-600">Your purchase receipts as NFTs</p>
                                                </div>
                                            </div>

                                            {nftReceipts.length > 0 ? (
                                                <div className="space-y-3">
                                                    {nftReceipts.slice(0, 3).map((nft) => (
                                                        <div key={nft.tokenId} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                                                            <div>
                                                                <span className="font-medium text-gray-900">NFT #{nft.tokenId}</span>
                                                                <p className="text-sm text-gray-600">
                                                                    Order #{nft.orderId} • {nft.productIds.length} items
                                                                </p>
                                                            </div>
                                                            <span className="text-sm font-medium text-purple-600">
                                                                ${(Number(nft.totalAmount) / 1e18).toFixed(2)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                    {nftReceipts.length > 3 && (
                                                        <p className="text-sm text-gray-600 text-center">
                                                            +{nftReceipts.length - 3} more NFTs
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="text-gray-600 text-sm">No NFT receipts yet. Make a crypto purchase to get your first NFT receipt!</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'analytics' && (
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 mb-6">Shopping Analytics</h2>

                                        <div className="grid md:grid-cols-2 gap-6">
                                            {/* Order Statistics */}
                                            <div className="border border-gray-200 rounded-lg p-4">
                                                <h3 className="font-medium text-gray-900 mb-4">Order Statistics</h3>
                                                <div className="space-y-3">
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Total Orders</span>
                                                        <span className="font-medium">{totalOrders}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Crypto Orders</span>
                                                        <span className="font-medium">{cryptoOrders}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Traditional Orders</span>
                                                        <span className="font-medium">{totalOrders - cryptoOrders}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Average Order Value</span>
                                                        <span className="font-medium">
                                                            ${totalOrders > 0 ? (totalSpent / totalOrders).toFixed(2) : '0.00'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Category Breakdown */}
                                            <div className="border border-gray-200 rounded-lg p-4">
                                                <h3 className="font-medium text-gray-900 mb-4">Category Preferences</h3>
                                                <div className="space-y-2">
                                                    {preferences.categories.length > 0 ? (
                                                        preferences.categories.map((category) => (
                                                            <div key={category} className="flex items-center justify-between">
                                                                <span className="text-gray-600">{category}</span>
                                                                <HeartIcon className="h-4 w-4 text-red-500" />
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <p className="text-gray-600 text-sm">No category preferences set</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}
