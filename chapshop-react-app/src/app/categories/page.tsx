'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MagnifyingGlassIcon, TagIcon } from '@heroicons/react/24/outline';
import Navigation from '@/components/layout/Navigation';

const categories = [
    {
        id: 1,
        name: 'Electronics',
        description: 'Phones, laptops, gadgets and more',
        image: '/electronics.jpg',
        subcategories: ['Smartphones', 'Laptops', 'Gaming', 'Audio', 'Cameras'],
        color: 'from-blue-400 to-purple-600'
    },
    {
        id: 2,
        name: 'Fashion',
        description: 'Clothing, shoes, and accessories',
        image: '/fashion.jpg',
        subcategories: ['Men\'s Wear', 'Women\'s Wear', 'Shoes', 'Accessories', 'Jewelry'],
        color: 'from-pink-400 to-red-600'
    },
    {
        id: 3,
        name: 'Home & Garden',
        description: 'Furniture, decor, and appliances',
        image: '/home.jpg',
        subcategories: ['Furniture', 'Kitchen', 'Decor', 'Garden', 'Tools'],
        color: 'from-green-400 to-teal-600'
    },
    {
        id: 4,
        name: 'Sports & Outdoors',
        description: 'Fitness, outdoor gear, and sports',
        image: '/sports.jpg',
        subcategories: ['Fitness', 'Outdoor', 'Team Sports', 'Water Sports', 'Winter Sports'],
        color: 'from-orange-400 to-yellow-600'
    },
    {
        id: 5,
        name: 'Health & Beauty',
        description: 'Skincare, wellness, and personal care',
        image: '/beauty.jpg',
        subcategories: ['Skincare', 'Makeup', 'Hair Care', 'Wellness', 'Supplements'],
        color: 'from-purple-400 to-pink-600'
    },
    {
        id: 6,
        name: 'Books & Media',
        description: 'Books, movies, music, and games',
        image: '/books.jpg',
        subcategories: ['Books', 'Movies', 'Music', 'Games', 'Magazines'],
        color: 'from-indigo-400 to-blue-600'
    },
    {
        id: 7,
        name: 'Automotive',
        description: 'Car parts, accessories, and tools',
        image: '/automotive.jpg',
        subcategories: ['Car Parts', 'Motorcycle', 'Tools', 'Accessories', 'Maintenance'],
        color: 'from-gray-400 to-slate-600'
    },
    {
        id: 8,
        name: 'Baby & Kids',
        description: 'Baby care, toys, and children\'s items',
        image: '/baby.jpg',
        subcategories: ['Baby Care', 'Toys', 'Kids Clothing', 'Strollers', 'Feeding'],
        color: 'from-yellow-400 to-orange-600'
    }
];

export default function CategoriesPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [filteredCategories, setFilteredCategories] = useState(categories);

    useEffect(() => {
        if (searchTerm) {
            const filtered = categories.filter(category =>
                category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                category.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                category.subcategories.some(sub =>
                    sub.toLowerCase().includes(searchTerm.toLowerCase())
                )
            );
            setFilteredCategories(filtered);
        } else {
            setFilteredCategories(categories);
        }
    }, [searchTerm]);

    const handleCategoryClick = (categoryId: number) => {
        setSelectedCategory(selectedCategory === categoryId ? null : categoryId);
    };

    const handleChatWithCategory = (categoryName: string) => {
        // Redirect to chat with pre-filled category
        window.location.href = `/chat?category=${encodeURIComponent(categoryName)}`;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navigation />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="text-center mb-12">
                    <motion.h1
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-4xl font-bold text-gray-900 mb-4"
                    >
                        Shop by Categories
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="text-xl text-gray-600 max-w-2xl mx-auto"
                    >
                        Discover amazing products across all our categories. Click on a category to explore subcategories or start chatting about what you need.
                    </motion.p>
                </div>

                {/* Search Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="max-w-md mx-auto mb-12"
                >
                    <div className="relative">
                        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search categories..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500 bg-white"
                        />
                    </div>
                </motion.div>

                {/* Categories Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredCategories.map((category, index) => (
                        <motion.div
                            key={category.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
                            onClick={() => handleCategoryClick(category.id)}
                        >
                            {/* Category Header */}
                            <div className={`h-32 bg-gradient-to-br ${category.color} p-6 flex items-center justify-center`}>
                                <div className="text-center">
                                    <TagIcon className="h-8 w-8 text-white mx-auto mb-2" />
                                    <h3 className="text-lg font-semibold text-white">{category.name}</h3>
                                </div>
                            </div>

                            {/* Category Content */}
                            <div className="p-6">
                                <p className="text-gray-600 text-sm mb-4">{category.description}</p>

                                {/* Subcategories (shown when expanded) */}
                                <motion.div
                                    initial={false}
                                    animate={{
                                        height: selectedCategory === category.id ? 'auto' : 0,
                                        opacity: selectedCategory === category.id ? 1 : 0
                                    }}
                                    transition={{ duration: 0.3 }}
                                    className="overflow-hidden"
                                >
                                    {selectedCategory === category.id && (
                                        <div className="space-y-2 mb-4">
                                            <h4 className="font-medium text-gray-800 text-sm">Subcategories:</h4>
                                            <div className="flex flex-wrap gap-1">
                                                {category.subcategories.map((sub, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                                                    >
                                                        {sub}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>

                                {/* Action Buttons */}
                                <div className="flex space-x-2">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleChatWithCategory(category.name);
                                        }}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors duration-200"
                                    >
                                        Chat About This
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleCategoryClick(category.id);
                                        }}
                                        className="px-4 py-2 border border-gray-300 hover:border-gray-400 text-gray-700 rounded-lg text-sm font-medium transition-colors duration-200"
                                    >
                                        {selectedCategory === category.id ? 'Less' : 'More'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* No Results */}
                {filteredCategories.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-12"
                    >
                        <TagIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-500 mb-2">No categories found</h3>
                        <p className="text-gray-400">Try adjusting your search terms</p>
                    </motion.div>
                )}

                {/* Chat Suggestion */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    className="mt-16 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8 text-center"
                >
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        Can&apos;t find what you&apos;re looking for?
                    </h2>
                    <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                        Start a conversation with our AI assistant. Describe what you need, and we&apos;ll help you find the perfect products across all categories.
                    </p>
                    <button
                        onClick={() => window.location.href = '/chat'}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium transition-colors duration-200"
                    >
                        Start Chatting
                    </button>
                </motion.div>
            </div>
        </div>
    );
}
