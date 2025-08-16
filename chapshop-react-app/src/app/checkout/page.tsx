'use client';

import React, { useState } from 'react';
import { useWalletAuthState } from '@/services/walletAuth';
import { motion } from 'framer-motion';
import { useOrderStore } from '@/store/orderStore';
import { useCartStore } from '@/store/cartStore';
import {
    CreditCardIcon,
    CurrencyDollarIcon,
    ShieldCheckIcon,
    DocumentTextIcon,
    CheckCircleIcon,
    WalletIcon,
    LinkIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

interface CheckoutFormData {
    name: string;
    email: string;
    address: string;
    city: string;
    zipCode: string;
    country: string;
}

export default function CheckoutPage() {
    const { items, getTotalPrice, clearCart } = useCartStore();
    const { createOrder, connectWallet, walletAddress, isProcessing, setWalletAddress } = useOrderStore() as any;
    const { address: privyAddress } = useWalletAuthState();

    // Prefer on-chain orderStore address; fall back to Privy wallet address for gating
    const effectiveWalletAddress = walletAddress || privyAddress;

    // If Privy address exists but orderStore not synced (e.g., user connected via Privy but not blockchainService), sync it for gating purposes only
    if (privyAddress && !walletAddress) {
        setWalletAddress(privyAddress);
    }

    const [formData, setFormData] = useState<CheckoutFormData>({
        name: '',
        email: '',
        address: '',
        city: '',
        zipCode: '',
        country: ''
    });

    const [paymentMethod, setPaymentMethod] = useState<'crypto' | 'traditional'>('crypto');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const totalAmount = getTotalPrice();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleConnectWallet = async () => {
        const success = await connectWallet();
        if (success) {
            toast.success('Wallet connected successfully!');
            setPaymentMethod('crypto');
        } else {
            toast.error('Failed to connect wallet');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (items.length === 0) {
            toast.error('Your cart is empty');
            return;
        }

        // New requirement: user must connect wallet before placing ANY order (even traditional)
        if (!effectiveWalletAddress) {
            toast.error('Please connect your wallet before placing an order');
            return;
        }

        setIsSubmitting(true);

        try {
            const orderItems = items.map(item => ({
                id: item.id,
                name: item.name,
                price: typeof item.price === 'string'
                    ? parseFloat((item.price as string).replace(/[^0-9.]/g, '')) || 0
                    : item.price || 0,
                quantity: item.quantity,
                image: item.image,
                category: item.category
            }));

            const result = await createOrder(orderItems, formData);

            if (result.success) {
                clearCart();
                toast.success('Order created successfully!');

                if (paymentMethod === 'crypto' && walletAddress) {
                    toast.success('Blockchain order initiated. Check your wallet for transaction confirmation.');
                }

                // Redirect to order confirmation
                window.location.href = `/orders/${result.orderId}`;
            } else {
                toast.error(result.error || 'Failed to create order');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            toast.error('An unexpected error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
                    <p className="text-gray-600 mb-6">Add some items to your cart before checkout</p>
                    <button
                        onClick={() => window.location.href = '/chat'}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Start Shopping with AI
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Checkout Form */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-lg shadow-sm p-6"
                    >
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h2>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Shipping Information */}
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Shipping Information</h3>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Address
                                        </label>
                                        <input
                                            type="text"
                                            name="address"
                                            value={formData.address}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            City
                                        </label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={formData.city}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            ZIP Code
                                        </label>
                                        <input
                                            type="text"
                                            name="zipCode"
                                            value={formData.zipCode}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Country
                                        </label>
                                        <select
                                            name="country"
                                            value={formData.country}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
                                        >
                                            <option value="">Select Country</option>
                                            <option value="US">United States</option>
                                            <option value="CA">Canada</option>
                                            <option value="UK">United Kingdom</option>
                                            <option value="DE">Germany</option>
                                            <option value="FR">France</option>
                                            <option value="NG">Nigeria</option>
                                            <option value="KE">Kenya</option>
                                            <option value="ZA">South Africa</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Method */}
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Method</h3>
                                {!effectiveWalletAddress && (
                                    <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md text-sm text-yellow-800 flex items-start space-x-2">
                                        <ShieldCheckIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                        <span>Connect your wallet to proceed with checkout. You can browse products without signing in, but ordering requires a wallet connection.</span>
                                    </div>
                                )}
                                <div className="space-y-3">
                                    {/* Crypto Payment */}
                                    <div
                                        className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${paymentMethod === 'crypto'
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        onClick={() => setPaymentMethod('crypto')}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <WalletIcon className="h-6 w-6 text-blue-600" />
                                                <div>
                                                    <h4 className="font-medium text-gray-900">Crypto Payment</h4>
                                                    <p className="text-sm text-gray-600">Pay with cryptocurrency (Recommended)</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <ShieldCheckIcon className="h-5 w-5 text-green-500" />
                                                <DocumentTextIcon className="h-5 w-5 text-blue-500" />
                                                <span className="text-xs text-gray-500">NFT Receipt</span>
                                            </div>
                                        </div>

                                        {paymentMethod === 'crypto' && (
                                            <div className="mt-4 pt-4 border-t border-gray-200">
                                                {!effectiveWalletAddress ? (
                                                    <button
                                                        type="button"
                                                        onClick={handleConnectWallet}
                                                        className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                                                    >
                                                        <LinkIcon className="h-4 w-4" />
                                                        <span>Connect Wallet</span>
                                                    </button>
                                                ) : (
                                                    <div className="flex items-center space-x-2 text-sm text-green-600">
                                                        <CheckCircleIcon className="h-4 w-4" />
                                                        <span>Wallet Connected: {effectiveWalletAddress.slice(0, 6)}...{effectiveWalletAddress.slice(-4)}</span>
                                                    </div>
                                                )}
                                                <div className="mt-2 text-xs text-gray-600">
                                                    Benefits: Instant payments, NFT receipt for proof of purchase, decentralized security
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Traditional Payment */}
                                    <div
                                        className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${paymentMethod === 'traditional'
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        onClick={() => setPaymentMethod('traditional')}
                                    >
                                        <div className="flex items-center space-x-3">
                                            <CreditCardIcon className="h-6 w-6 text-gray-600" />
                                            <div>
                                                <h4 className="font-medium text-gray-900">Traditional Payment</h4>
                                                <p className="text-sm text-gray-600">Credit card or bank transfer</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting || isProcessing || !effectiveWalletAddress}
                                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {isSubmitting || isProcessing ? (
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        <span>Processing...</span>
                                    </div>
                                ) : (
                                    (effectiveWalletAddress ? `Place Order - $${totalAmount.toFixed(2)}` : 'Connect Wallet to Order')
                                )}
                            </button>
                        </form>
                    </motion.div>

                    {/* Order Summary */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-lg shadow-sm p-6 h-fit"
                    >
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Order Summary</h3>

                        <div className="space-y-4">
                            {items.map((item) => (
                                <div key={item.id} className="flex items-center space-x-3">
                                    <img
                                        src={item.image || '/placeholder-product.jpg'}
                                        alt={item.name}
                                        className="w-12 h-12 object-cover rounded-lg"
                                    />
                                    <div className="flex-1">
                                        <h4 className="font-medium text-gray-900 text-sm">{item.name}</h4>
                                        <p className="text-gray-600 text-xs">Qty: {item.quantity}</p>
                                    </div>
                                    <span className="font-medium text-gray-900">
                                        ${((typeof item.price === 'string'
                                            ? parseFloat((item.price as string).replace(/[^0-9.]/g, '')) || 0
                                            : item.price || 0) * item.quantity).toFixed(2)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-gray-200 mt-6 pt-6">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-gray-600">Subtotal</span>
                                <span className="font-medium">${totalAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-gray-600">Shipping</span>
                                <span className="font-medium">FREE</span>
                            </div>
                            <div className="flex justify-between items-center text-lg font-bold">
                                <span>Total</span>
                                <span>${totalAmount.toFixed(2)}</span>
                            </div>
                        </div>

                        {paymentMethod === 'crypto' && (
                            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                                <div className="flex items-center space-x-2 text-blue-800 text-sm">
                                    <DocumentTextIcon className="h-4 w-4" />
                                    <span className="font-medium">NFT Receipt Included</span>
                                </div>
                                <p className="text-blue-700 text-xs mt-1">
                                    You&apos;ll receive an NFT as proof of purchase that can be used for warranty claims and resale verification.
                                </p>
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
