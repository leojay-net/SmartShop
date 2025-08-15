'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useOrderStore } from '@/store/orderStore';
import {
    ShoppingBagIcon,
    DocumentTextIcon,
    EyeIcon,
    ArrowTopRightOnSquareIcon,
    ChevronRightIcon,
    CalendarIcon
} from '@heroicons/react/24/outline';

export default function OrdersPage() {
    const { orders, loadUserOrders, nftReceipts, connectWallet, walletAddress } = useOrderStore();

    useEffect(() => {
        loadUserOrders();
    }, [loadUserOrders]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'text-yellow-600 bg-yellow-100';
            case 'processing': return 'text-blue-600 bg-blue-100';
            case 'paid': return 'text-green-600 bg-green-100';
            case 'shipped': return 'text-purple-600 bg-purple-100';
            case 'delivered': return 'text-green-600 bg-green-100';
            case 'cancelled': return 'text-red-600 bg-red-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    const handleConnectWallet = async () => {
        await connectWallet();
    };

    if (!walletAddress && orders.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center py-16">
                        <ShoppingBagIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">No Orders Yet</h2>
                        <p className="text-gray-600 mb-8 max-w-md mx-auto">
                            Connect your wallet to view your blockchain orders and NFT receipts, or start shopping to create your first order.
                        </p>
                        <div className="space-y-4">
                            <button
                                onClick={handleConnectWallet}
                                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors mr-4"
                            >
                                Connect Wallet
                            </button>
                            <button
                                onClick={() => window.location.href = '/chat'}
                                className="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors"
                            >
                                Start Shopping with AI
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Your Orders</h1>
                    <p className="text-gray-600 mt-2">
                        Track your purchases and view your NFT receipts
                    </p>
                    {walletAddress && (
                        <div className="mt-4 flex items-center space-x-2 text-sm text-green-600">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span>Wallet connected: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</span>
                        </div>
                    )}
                </div>

                {/* NFT Receipts Section */}
                {nftReceipts.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 mb-8 border border-blue-200"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-3">
                                <DocumentTextIcon className="h-6 w-6 text-blue-600" />
                                <h2 className="text-xl font-bold text-gray-900">Your NFT Receipts</h2>
                            </div>
                            <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                                {nftReceipts.length} NFT{nftReceipts.length !== 1 ? 's' : ''}
                            </span>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {nftReceipts.map((nft) => (
                                <div key={nft.tokenId} className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-sm font-medium text-gray-900">NFT #{nft.tokenId}</span>
                                        <span className="text-xs text-gray-500">
                                            Order #{nft.orderId}
                                        </span>
                                    </div>
                                    <div className="text-sm text-gray-600 space-y-1 mb-4">
                                        <p>{nft.productIds.length} item{nft.productIds.length !== 1 ? 's' : ''}</p>
                                        <p className="font-medium">${(Number(nft.totalAmount) / 1e18).toFixed(2)}</p>
                                        <p className="text-xs">
                                            {new Date(nft.timestamp * 1000).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="flex space-x-2">
                                        <button className="flex-1 bg-blue-600 text-white text-xs py-2 px-3 rounded hover:bg-blue-700 transition-colors">
                                            <EyeIcon className="h-3 w-3 inline mr-1" />
                                            View
                                        </button>
                                        <button className="flex-1 border border-blue-600 text-blue-600 text-xs py-2 px-3 rounded hover:bg-blue-50 transition-colors">
                                            <ArrowTopRightOnSquareIcon className="h-3 w-3 inline mr-1" />
                                            Explorer
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* Orders List */}
                <div className="space-y-4">
                    {orders.length === 0 ? (
                        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                            <ShoppingBagIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
                            <p className="text-gray-600 mb-6">Start shopping to see your orders here</p>
                            <button
                                onClick={() => window.location.href = '/chat'}
                                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Start Shopping with AI
                            </button>
                        </div>
                    ) : (
                        orders.map((order) => (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                            >
                                <div className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h3 className="text-lg font-medium text-gray-900">
                                                Order #{order.id}
                                            </h3>
                                            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                                <div className="flex items-center space-x-1">
                                                    <CalendarIcon className="h-4 w-4" />
                                                    <span>{order.createdAt.toLocaleDateString()}</span>
                                                </div>
                                                {order.orderId && (
                                                    <span className="text-blue-600">
                                                        Blockchain ID: {order.orderId}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                            </span>
                                            {order.paymentMethod === 'crypto' && (
                                                <div className="flex items-center space-x-1 text-blue-600">
                                                    <DocumentTextIcon className="h-4 w-4" />
                                                    <span className="text-xs">NFT</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                                        {order.items.slice(0, 3).map((item) => (
                                            <div key={item.id} className="flex items-center space-x-3">
                                                <img
                                                    src={item.image || '/placeholder-product.jpg'}
                                                    alt={item.name}
                                                    className="w-12 h-12 object-cover rounded-lg"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-medium text-gray-900 text-sm truncate">
                                                        {item.name}
                                                    </h4>
                                                    <p className="text-gray-600 text-xs">
                                                        Qty: {item.quantity} • ${item.price.toFixed(2)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                        {order.items.length > 3 && (
                                            <div className="flex items-center justify-center text-gray-500 text-sm">
                                                +{order.items.length - 3} more items
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                                        <div>
                                            <span className="text-lg font-bold text-gray-900">
                                                ${order.totalAmount.toFixed(2)}
                                            </span>
                                            <span className="text-gray-600 text-sm ml-2">
                                                ({order.items.length} item{order.items.length !== 1 ? 's' : ''})
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => window.location.href = `/orders/${order.id}`}
                                            className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
                                        >
                                            <span>View Details</span>
                                            <ChevronRightIcon className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>

                {/* Continue Shopping CTA */}
                {orders.length > 0 && (
                    <div className="mt-8 text-center">
                        <button
                            onClick={() => window.location.href = '/chat'}
                            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Continue Shopping with AI
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
