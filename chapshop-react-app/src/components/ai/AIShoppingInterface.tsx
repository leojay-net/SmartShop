'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAIStore } from '@/store/aiStore';
import { useCartStore } from '@/store/cartStore';
import { useOrderStore } from '@/store/orderStore';
import {
    SparklesIcon,
    ShoppingCartIcon,
    HeartIcon,
    StarIcon,
    MagnifyingGlassIcon,
    AdjustmentsHorizontalIcon,
    UserIcon,
    RocketLaunchIcon,
    ShieldCheckIcon,
    DocumentTextIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';

interface AIShoppingProps {
    onProductSelect?: (product: any) => void;
}

export default function AIShoppingInterface({ onProductSelect }: AIShoppingProps) {
    const {
        activeAgent,
        availableAgents,
        setActiveAgent,
        preferences,
        currentSession,
        startShoppingSession,
        updateSessionResults,
        isProcessing,
        setProcessing
    } = useAIStore();

    const { addItem } = useCartStore();
    const { walletAddress } = useOrderStore();

    const [query, setQuery] = useState('');
    const [showAgentSelector, setShowAgentSelector] = useState(false);
    const [recommendedProducts, setRecommendedProducts] = useState<any[]>([]);
    const [showPreferences, setShowPreferences] = useState(false);

    // Simulated AI product recommendations
    const mockProducts = [
        {
            id: 'ai_rec_1',
            name: 'Smart Wireless Earbuds Pro',
            description: 'High-quality wireless earbuds with AI noise cancellation and 24-hour battery life',
            price: 149.99,
            image: '/placeholder-product.jpg',
            category: 'Electronics',
            rating: 4.8,
            inStock: true,
            aiReason: 'Matches your preference for electronics and high-rated items'
        },
        {
            id: 'ai_rec_2',
            name: 'Sustainable Cotton T-Shirt',
            description: 'Eco-friendly organic cotton t-shirt in your preferred colors',
            price: 29.99,
            image: '/placeholder-product.jpg',
            category: 'Fashion',
            rating: 4.6,
            inStock: true,
            aiReason: 'Based on your sustainable shopping preferences'
        },
        {
            id: 'ai_rec_3',
            name: 'Smart Home Security Camera',
            description: 'AI-powered security camera with facial recognition and mobile alerts',
            price: 199.99,
            image: '/placeholder-product.jpg',
            category: 'Home & Garden',
            rating: 4.7,
            inStock: true,
            aiReason: 'Recommended for smart home enthusiasts'
        }
    ];

    const handleSearch = async () => {
        if (!query.trim()) return;

        setProcessing(true);
        const session = startShoppingSession(query, activeAgent?.id);

        try {
            // Simulate AI processing
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Filter and score products based on query and preferences
            const filteredProducts = mockProducts.filter(product =>
                product.name.toLowerCase().includes(query.toLowerCase()) ||
                product.description.toLowerCase().includes(query.toLowerCase()) ||
                product.category.toLowerCase().includes(query.toLowerCase())
            );

            const results = filteredProducts.length > 0 ? filteredProducts : mockProducts.slice(0, 2);

            updateSessionResults(session.id, results);
            setRecommendedProducts(results);

            toast.success(`${activeAgent?.name} found ${results.length} personalized recommendations!`);
        } catch (error) {
            toast.error('Failed to get AI recommendations');
        } finally {
            setProcessing(false);
        }
    };

    const handleAddToCart = (product: any) => {
        addItem(product);
        toast.success(`${product.name} added to cart!`);

        if (onProductSelect) {
            onProductSelect(product);
        }
    };

    const renderStars = (rating: number) => {
        return (
            <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <div key={star}>
                        {star <= rating ? (
                            <StarIconSolid className="w-4 h-4 text-yellow-400" />
                        ) : (
                            <StarIcon className="w-4 h-4 text-gray-300" />
                        )}
                    </div>
                ))}
                <span className="text-sm text-gray-600 ml-1">({rating})</span>
            </div>
        );
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {/* AI Agent Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <div className="relative">
                        <img
                            src={activeAgent?.avatar || '/Chatshop Icon/robot-with-mobile.png'}
                            alt={activeAgent?.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-blue-500"
                        />
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>
                    <div>
                        <h3 className="font-medium text-gray-900">{activeAgent?.name}</h3>
                        <p className="text-sm text-blue-600">{activeAgent?.specialty}</p>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    {walletAddress && (
                        <div className="flex items-center space-x-1 text-green-600 bg-green-50 px-2 py-1 rounded-full">
                            <ShieldCheckIcon className="h-3 w-3" />
                            <span className="text-xs font-medium">Crypto Ready</span>
                        </div>
                    )}
                    <button
                        onClick={() => setShowAgentSelector(!showAgentSelector)}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <UserIcon className="h-5 w-5" />
                    </button>
                    <button
                        onClick={() => setShowPreferences(!showPreferences)}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <AdjustmentsHorizontalIcon className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Agent Selector */}
            <AnimatePresence>
                {showAgentSelector && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-6 p-4 bg-gray-50 rounded-lg"
                    >
                        <h4 className="font-medium text-gray-900 mb-3">Choose Your AI Shopping Agent</h4>
                        <div className="grid grid-cols-2 gap-2">
                            {availableAgents.map((agent) => (
                                <button
                                    key={agent.id}
                                    onClick={() => {
                                        setActiveAgent(agent);
                                        setShowAgentSelector(false);
                                        toast.success(`Switched to ${agent.name}`);
                                    }}
                                    className={`flex items-center space-x-2 p-2 rounded-lg text-left transition-colors ${activeAgent?.id === agent.id
                                        ? 'bg-blue-100 border border-blue-300'
                                        : 'bg-white border border-gray-200 hover:border-gray-300'
                                        }`}
                                >
                                    <img
                                        src={agent.avatar}
                                        alt={agent.name}
                                        className="w-8 h-8 rounded-full object-cover"
                                    />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">{agent.name}</p>
                                        <p className="text-xs text-gray-600">{agent.specialty}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Search Interface */}
            <div className="mb-6">
                <div className="relative">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        placeholder={`Ask ${activeAgent?.name} to find products for you...`}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 bg-white"
                        disabled={isProcessing}
                    />
                    <MagnifyingGlassIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                </div>

                <div className="flex justify-between items-center mt-3">
                    <div className="flex flex-wrap gap-2">
                        {['Wireless Headphones', 'Sustainable Fashion', 'Smart Home', 'Fitness Gear'].map((suggestion) => (
                            <button
                                key={suggestion}
                                onClick={() => setQuery(suggestion)}
                                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={handleSearch}
                        disabled={isProcessing || !query.trim()}
                        className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isProcessing ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                <span>Thinking...</span>
                            </>
                        ) : (
                            <>
                                <SparklesIcon className="h-4 w-4" />
                                <span>Find Products</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* AI Recommendations */}
            <AnimatePresence>
                {recommendedProducts.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-4"
                    >
                        <div className="flex items-center space-x-2 mb-4">
                            <RocketLaunchIcon className="h-5 w-5 text-blue-600" />
                            <h4 className="font-medium text-gray-900">
                                AI-Curated Recommendations
                            </h4>
                            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                {recommendedProducts.length} found
                            </span>
                        </div>

                        {recommendedProducts.map((product) => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                            >
                                <div className="flex space-x-4">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-20 h-20 object-cover rounded-lg"
                                    />
                                    <div className="flex-1">
                                        <h5 className="font-medium text-gray-900 mb-1">{product.name}</h5>
                                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                            {product.description}
                                        </p>

                                        {product.aiReason && (
                                            <div className="flex items-center space-x-1 mb-2">
                                                <SparklesIcon className="h-3 w-3 text-blue-500" />
                                                <span className="text-xs text-blue-600 italic">
                                                    {product.aiReason}
                                                </span>
                                            </div>
                                        )}

                                        <div className="flex items-center space-x-2 mb-3">
                                            {renderStars(product.rating)}
                                            <span className="text-xs text-gray-500">•</span>
                                            <span className="text-xs text-gray-500">{product.category}</span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <span className="text-lg font-bold text-gray-900">
                                                    ${product.price}
                                                </span>
                                                <span className={`text-xs px-2 py-1 rounded-full ${product.inStock
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                                    }`}>
                                                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                                                </span>
                                            </div>

                                            <div className="flex items-center space-x-2">
                                                <button
                                                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                                >
                                                    <HeartIcon className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleAddToCart(product)}
                                                    disabled={!product.inStock}
                                                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${product.inStock
                                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                        }`}
                                                >
                                                    <ShoppingCartIcon className="h-4 w-4" />
                                                    <span>Add to Cart</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Benefits Footer */}
            <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="flex flex-col items-center space-y-2">
                        <SparklesIcon className="h-6 w-6 text-blue-600" />
                        <span className="text-xs text-gray-600">AI-Powered</span>
                    </div>
                    <div className="flex flex-col items-center space-y-2">
                        <ShieldCheckIcon className="h-6 w-6 text-green-600" />
                        <span className="text-xs text-gray-600">Secure Payments</span>
                    </div>
                    <div className="flex flex-col items-center space-y-2">
                        <DocumentTextIcon className="h-6 w-6 text-purple-600" />
                        <span className="text-xs text-gray-600">NFT Receipts</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
