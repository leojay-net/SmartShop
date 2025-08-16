'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useOrderStore } from '@/store/orderStore';
import {
    CheckCircleIcon,
    DocumentTextIcon,
    TruckIcon,
    CreditCardIcon,
    ChevronRightIcon,
    EyeIcon,
    ArrowTopRightOnSquareIcon
} from '@heroicons/react/24/outline';

interface OrderDetailsPageProps {
    params: Promise<{ id: string }>;
}

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
    const { getOrderById, syncBlockchainOrder, nftReceipts } = useOrderStore();
    const [order, setOrder] = useState<any>(null);
    const [nftReceipt, setNftReceipt] = useState<any>(null);
    const [paramId, setParamId] = useState<string>('');

    useEffect(() => {
        const initPage = async () => {
            const resolvedParams = await params;
            setParamId(resolvedParams.id);
            const foundOrder = getOrderById(resolvedParams.id);
            setOrder(foundOrder);
        };

        initPage();
    }, [params, getOrderById]);

    useEffect(() => {
        const syncOrder = async () => {
            if (order?.orderId) {
                await syncBlockchainOrder(order.id);
                setOrder(getOrderById(paramId));
            }
        };

        if (order && paramId) {
            syncOrder();

            // Find NFT receipt for this order
            const receipt = nftReceipts.find(nft => nft.orderId === order?.orderId);
            setNftReceipt(receipt);
        }
    }, [order?.orderId, paramId, syncBlockchainOrder, getOrderById, nftReceipts]);

    if (!order) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Order not found</h2>
                    <p className="text-gray-600 mb-6">The order you&apos;re looking for doesn&apos;t exist</p>
                    <button
                        onClick={() => window.location.href = '/chat'}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        );
    }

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

    const getStatusSteps = () => {
        const steps = [
            { key: 'pending', label: 'Order Placed', icon: CheckCircleIcon },
            { key: 'paid', label: 'Payment Confirmed', icon: CreditCardIcon },
            { key: 'processing', label: 'Processing', icon: DocumentTextIcon },
            { key: 'shipped', label: 'Shipped', icon: TruckIcon },
            { key: 'delivered', label: 'Delivered', icon: CheckCircleIcon }
        ];

        const statusOrder = ['pending', 'paid', 'processing', 'shipped', 'delivered'];
        const currentIndex = statusOrder.indexOf(order.status);

        return steps.map((step, index) => ({
            ...step,
            isActive: index <= currentIndex,
            isCurrent: index === currentIndex
        }));
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-lg shadow-sm"
                >
                    {/* Header */}
                    <div className="border-b border-gray-200 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Order #{order.id}</h1>
                                <p className="text-gray-600">
                                    Placed on {order.createdAt.toLocaleDateString()}
                                </p>
                            </div>
                            <div className="flex items-center space-x-3">
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                </span>
                                {order.orderId && (
                                    <span className="text-sm text-gray-500">
                                        Blockchain ID: {order.orderId}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="p-6">
                        <div className="grid lg:grid-cols-3 gap-8">
                            {/* Order Progress */}
                            <div className="lg:col-span-2">
                                <h2 className="text-lg font-medium text-gray-900 mb-6">Order Status</h2>
                                <div className="space-y-4">
                                    {getStatusSteps().map((step, index) => (
                                        <div key={step.key} className="flex items-center">
                                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${step.isActive ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'
                                                }`}>
                                                <step.icon className="w-4 h-4" />
                                            </div>
                                            <div className="ml-4 flex-1">
                                                <h3 className={`text-sm font-medium ${step.isActive ? 'text-gray-900' : 'text-gray-500'
                                                    }`}>
                                                    {step.label}
                                                </h3>
                                                {step.isCurrent && order.status !== 'cancelled' && (
                                                    <p className="text-xs text-blue-600">Current status</p>
                                                )}
                                            </div>
                                            {index < getStatusSteps().length - 1 && (
                                                <ChevronRightIcon className="w-4 h-4 text-gray-300 ml-2" />
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* NFT Receipt Section */}
                                {nftReceipt && (
                                    <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                                        <div className="flex items-center space-x-3 mb-4">
                                            <DocumentTextIcon className="h-6 w-6 text-blue-600" />
                                            <h3 className="text-lg font-medium text-gray-900">NFT Purchase Receipt</h3>
                                        </div>
                                        <p className="text-gray-700 mb-4">
                                            Your purchase has been minted as an NFT! This serves as immutable proof of purchase and can be used for warranty claims or resale verification.
                                        </p>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div>
                                                <span className="block text-sm font-medium text-gray-700">Token ID</span>
                                                <span className="text-blue-600 font-mono">#{nftReceipt.tokenId}</span>
                                            </div>
                                            <div>
                                                <span className="block text-sm font-medium text-gray-700">Transaction Hash</span>
                                                <span className="text-blue-600 font-mono text-xs">
                                                    {nftReceipt.ccipMessageId.slice(0, 16)}...
                                                </span>
                                            </div>
                                        </div>
                                        <div className="mt-4 flex space-x-3">
                                            <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                                <EyeIcon className="h-4 w-4" />
                                                <span>View NFT</span>
                                            </button>
                                            <button className="flex items-center space-x-2 border border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors">
                                                <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                                                <span>View on Explorer</span>
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Order Items */}
                                <div className="mt-8">
                                    <h2 className="text-lg font-medium text-gray-900 mb-4">Order Items</h2>
                                    <div className="space-y-4">
                                        {order.items.map((item) => (
                                            <div key={item.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                                                <img
                                                    src={item.image || '/placeholder-product.jpg'}
                                                    alt={item.name}
                                                    className="w-16 h-16 object-cover rounded-lg"
                                                />
                                                <div className="flex-1">
                                                    <h3 className="font-medium text-gray-900">{item.name}</h3>
                                                    <p className="text-gray-600">Category: {item.category}</p>
                                                    <p className="text-gray-600">Quantity: {item.quantity}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-medium text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                                                    <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Order Summary */}
                            <div className="space-y-6">
                                {/* Payment Summary */}
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h3 className="font-medium text-gray-900 mb-3">Payment Summary</h3>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Subtotal</span>
                                            <span className="font-medium">${order.totalAmount.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Shipping</span>
                                            <span className="font-medium">FREE</span>
                                        </div>
                                        <div className="border-t border-gray-200 pt-2">
                                            <div className="flex justify-between">
                                                <span className="font-medium text-gray-900">Total</span>
                                                <span className="font-bold text-gray-900">${order.totalAmount.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-gray-200">
                                        <span className="text-sm text-gray-600">Payment Method</span>
                                        <div className="flex items-center space-x-2 mt-1">
                                            {order.paymentMethod === 'crypto' ? (
                                                <>
                                                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                                                        <span className="text-white text-xs font-bold">₿</span>
                                                    </div>
                                                    <span className="text-sm font-medium">Cryptocurrency</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CreditCardIcon className="w-5 h-5 text-gray-600" />
                                                    <span className="text-sm font-medium">Credit Card</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Shipping Address */}
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h3 className="font-medium text-gray-900 mb-3">Shipping Address</h3>
                                    <div className="text-sm text-gray-600 space-y-1">
                                        <p className="font-medium text-gray-900">{order.shippingDetails.name}</p>
                                        <p>{order.shippingDetails.address}</p>
                                        <p>{order.shippingDetails.city}, {order.shippingDetails.zipCode}</p>
                                        <p>{order.shippingDetails.country}</p>
                                        <p className="pt-2 border-t border-gray-200">
                                            Email: {order.shippingDetails.email}
                                        </p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="space-y-3">
                                    <button
                                        onClick={() => window.location.href = '/chat'}
                                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        Continue Shopping
                                    </button>
                                    {order.status === 'delivered' && (
                                        <button className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors">
                                            Leave Review
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
