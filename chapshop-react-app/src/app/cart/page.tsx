'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    TrashIcon,
    PlusIcon,
    MinusIcon,
    ShoppingBagIcon,
    CreditCardIcon,
    TruckIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';
import Navigation from '@/components/layout/Navigation';
import { toast } from 'react-hot-toast';

interface CartItem {
    id: string;
    title: string;
    price: string;
    originalPrice?: string;
    image: string;
    quantity: number;
    source: string;
    url: string;
    rating?: number;
    inStock: boolean;
}

export default function CartPage() {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'payment' | 'confirmation'>('cart');

    // Load cart from localStorage on component mount
    useEffect(() => {
        const savedCart = localStorage.getItem('chatshop_cart');
        if (savedCart) {
            try {
                setCartItems(JSON.parse(savedCart));
            } catch (error) {
                console.error('Error loading cart:', error);
                localStorage.removeItem('chatshop_cart');
            }
        }
        setLoading(false);
    }, []);

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        if (!loading) {
            localStorage.setItem('chatshop_cart', JSON.stringify(cartItems));
        }
    }, [cartItems, loading]);

    const updateQuantity = (id: string, newQuantity: number) => {
        if (newQuantity <= 0) {
            removeItem(id);
            return;
        }
        setCartItems(items =>
            items.map(item =>
                item.id === id ? { ...item, quantity: newQuantity } : item
            )
        );
        toast.success('Quantity updated');
    };

    const removeItem = (id: string) => {
        setCartItems(items => items.filter(item => item.id !== id));
        toast.success('Item removed from cart');
    };

    const clearCart = () => {
        setCartItems([]);
        toast.success('Cart cleared');
    };

    const calculateSubtotal = () => {
        return cartItems.reduce((total, item) => {
            const price = parseFloat(item.price.replace(/[^0-9.]/g, '')) || 0;
            return total + (price * item.quantity);
        }, 0);
    };

    const calculateTax = (subtotal: number) => {
        return subtotal * 0.1; // 10% tax
    };

    const calculateShipping = () => {
        return cartItems.length > 0 ? 10 : 0; // $10 flat shipping
    };

    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        const tax = calculateTax(subtotal);
        const shipping = calculateShipping();
        return subtotal + tax + shipping;
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    };

    const handleCheckout = () => {
        if (cartItems.length === 0) {
            toast.error('Your cart is empty');
            return;
        }
        setCheckoutStep('shipping');
    };

    const handleContinueShopping = () => {
        window.location.href = '/chat';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navigation />
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navigation />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Shopping Cart</h1>
                    <p className="text-gray-600">
                        {cartItems.length === 0 ? 'Your cart is empty' : `${cartItems.length} item${cartItems.length !== 1 ? 's' : ''} in your cart`}
                    </p>
                </motion.div>

                {cartItems.length === 0 ? (
                    // Empty Cart State
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center py-16"
                    >
                        <ShoppingBagIcon className="h-24 w-24 text-gray-300 mx-auto mb-6" />
                        <h2 className="text-2xl font-semibold text-gray-500 mb-4">Your cart is empty</h2>
                        <p className="text-gray-400 mb-8">Start shopping to add items to your cart</p>
                        <button
                            onClick={handleContinueShopping}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium transition-colors duration-200"
                        >
                            Start Shopping
                        </button>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Cart Items */}
                        <div className="lg:col-span-2 space-y-4">
                            <div className="bg-white rounded-xl shadow-sm p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-xl font-semibold text-gray-900">Cart Items</h2>
                                    <button
                                        onClick={clearCart}
                                        className="text-red-600 hover:text-red-700 text-sm font-medium"
                                    >
                                        Clear All
                                    </button>
                                </div>

                                <AnimatePresence>
                                    {cartItems.map((item, index) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -100 }}
                                            transition={{ duration: 0.3, delay: index * 0.1 }}
                                            className="flex items-center space-x-4 py-6 border-b border-gray-200 last:border-b-0"
                                        >
                                            {/* Product Image */}
                                            <div className="flex-shrink-0">
                                                <img
                                                    src={item.image || '/placeholder-product.jpg'}
                                                    alt={item.title}
                                                    className="w-20 h-20 object-cover rounded-lg"
                                                    onError={(e) => {
                                                        e.currentTarget.src = '/placeholder-product.jpg';
                                                    }}
                                                />
                                            </div>

                                            {/* Product Details */}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-lg font-medium text-gray-900 truncate">
                                                    {item.title}
                                                </h3>
                                                <p className="text-sm text-gray-500 mb-2">From {item.source}</p>
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-lg font-semibold text-gray-900">
                                                        {item.price}
                                                    </span>
                                                    {item.originalPrice && (
                                                        <span className="text-sm text-gray-500 line-through">
                                                            {item.originalPrice}
                                                        </span>
                                                    )}
                                                    {item.rating && (
                                                        <div className="flex items-center">
                                                            <span className="text-yellow-400">★</span>
                                                            <span className="text-sm text-gray-600 ml-1">{item.rating}</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex items-center mt-2">
                                                    <span className={`inline-block w-2 h-2 rounded-full mr-2 ${item.inStock ? 'bg-green-400' : 'bg-red-400'
                                                        }`}></span>
                                                    <span className={`text-sm ${item.inStock ? 'text-green-600' : 'text-red-600'
                                                        }`}>
                                                        {item.inStock ? 'In Stock' : 'Out of Stock'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Quantity Controls */}
                                            <div className="flex items-center space-x-3">
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                                                    disabled={!item.inStock}
                                                >
                                                    <MinusIcon className="h-4 w-4 text-gray-600" />
                                                </button>
                                                <span className="w-8 text-center font-medium">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                                                    disabled={!item.inStock}
                                                >
                                                    <PlusIcon className="h-4 w-4 text-gray-600" />
                                                </button>
                                            </div>

                                            {/* Remove Button */}
                                            <button
                                                onClick={() => removeItem(item.id)}
                                                className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                                            >
                                                <TrashIcon className="h-5 w-5" />
                                            </button>

                                            {/* Visit Store Button */}
                                            <a
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
                                            >
                                                Visit Store
                                            </a>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                className="bg-white rounded-xl shadow-sm p-6 sticky top-8"
                            >
                                <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h2>

                                <div className="space-y-4">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Subtotal</span>
                                        <span className="font-medium">{formatPrice(calculateSubtotal())}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Tax</span>
                                        <span className="font-medium">{formatPrice(calculateTax(calculateSubtotal()))}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Shipping</span>
                                        <span className="font-medium">{formatPrice(calculateShipping())}</span>
                                    </div>
                                    <div className="border-t border-gray-200 pt-4">
                                        <div className="flex justify-between">
                                            <span className="text-lg font-semibold">Total</span>
                                            <span className="text-lg font-semibold text-blue-600">
                                                {formatPrice(calculateTotal())}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 space-y-3">
                                    <button
                                        onClick={handleCheckout}
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                                    >
                                        <CreditCardIcon className="h-5 w-5" />
                                        <span>Proceed to Checkout</span>
                                    </button>
                                    <button
                                        onClick={handleContinueShopping}
                                        className="w-full border border-gray-300 hover:border-gray-400 text-gray-700 py-3 rounded-xl font-medium transition-colors duration-200"
                                    >
                                        Continue Shopping
                                    </button>
                                </div>

                                {/* Features */}
                                <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                                        <TruckIcon className="h-5 w-5 text-green-600" />
                                        <span>Free shipping on orders over $50</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                                        <CheckCircleIcon className="h-5 w-5 text-green-600" />
                                        <span>30-day return policy</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                )}

                {/* Recently Viewed or Recommendations */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="mt-12 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8 text-center"
                >
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        Need help finding more items?
                    </h2>
                    <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                        Chat with our AI assistant to discover more products that match your preferences and needs.
                    </p>
                    <button
                        onClick={() => window.location.href = '/chat'}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium transition-colors duration-200"
                    >
                        Start Shopping Assistant
                    </button>
                </motion.div>
            </div>
        </div>
    );
}
