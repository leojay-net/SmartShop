'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Navigation from '@/components/layout/Navigation';

export default function HomePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
            <Navigation variant="home" />

            {/* Hero Section */}
            <section className="relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="flex flex-col lg:flex-row items-center justify-between">
                        <motion.div
                            className="flex-1 text-center lg:text-left mb-12 lg:mb-0"
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                                Say Hello to{' '}
                                <span className="text-blue-600">Effortless Shopping</span>
                            </h1>
                            <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl">
                                Instant recommendations and quick orders just a chat away, with AI-powered
                                convenience at your fingertips
                            </p>
                            <Link
                                href="/chat"
                                className="inline-block bg-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                Start ChatShop
                            </Link>
                        </motion.div>

                        <motion.div
                            className="flex-1 max-w-md lg:max-w-lg"
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                        >
                            <div className="relative">
                                <Image
                                    src="/Chatshop Icon/Screenshot_2024-07-10_at_20-48-37_Free_Photo_3d_deliver_..._-removebg-preview 1.png"
                                    alt="Shopping Experience"
                                    width={500}
                                    height={400}
                                    className="object-contain w-full h-auto"
                                    priority
                                />
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Recommendations Section */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        className="text-center mb-12"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Try These Popular Searches
                        </h2>
                        <p className="text-lg text-gray-600">
                            Get started with these commonly searched items
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            "Find me men's shoes",
                            "Find me laptops under $1000",
                            "Show me trending electronics",
                            "Best deals on home appliances"
                        ].map((query, index) => (
                            <motion.div
                                key={index}
                                className="bg-gray-50 rounded-xl p-6 text-center hover:bg-blue-50 hover:border-blue-200 border border-gray-200 transition-all duration-200 cursor-pointer"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
                                whileHover={{ scale: 1.05 }}
                            >
                                <p className="text-gray-700 font-medium">{query}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        className="text-center mb-12"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.8 }}
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Why Choose ChatShop?
                        </h2>
                        <p className="text-lg text-gray-600">
                            Experience shopping like never before with our AI-powered features
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                title: "AI-Powered Recommendations",
                                description: "Get personalized product suggestions based on your preferences and shopping history",
                                icon: "🤖"
                            },
                            {
                                title: "Natural Language Search",
                                description: "Find products by simply describing what you're looking for in plain English",
                                icon: "💬"
                            },
                            {
                                title: "Instant Responses",
                                description: "Get immediate answers to your shopping questions and product comparisons",
                                icon: "⚡"
                            }
                        ].map((feature, index) => (
                            <motion.div
                                key={index}
                                className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-200"
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 1 + index * 0.2 }}
                            >
                                <div className="text-4xl mb-4">{feature.icon}</div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                                    {feature.title}
                                </h3>
                                <p className="text-gray-600">
                                    {feature.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-blue-600">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 1.6 }}
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                            Ready to Transform Your Shopping Experience?
                        </h2>
                        <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                            Join thousands of users who are already shopping smarter with ChatShop
                        </p>
                        <Link
                            href="/signup"
                            className="inline-block bg-white text-blue-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transform hover:scale-105 transition-all duration-200 shadow-lg"
                        >
                            Get Started Free
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <div className="flex items-center justify-center space-x-3 mb-6">
                            <div className="relative w-10 h-10">
                                <Image
                                    src="/Chatshop Icon/3d-render-talk-chat-bubbles-comment-app-icon 3.png"
                                    alt="ChatShop Icon"
                                    fill
                                    className="object-contain"
                                />
                            </div>
                            <span className="text-xl font-bold">ChatShop</span>
                        </div>
                        <p className="text-gray-400 mb-6">
                            Your intelligent shopping companion for effortless product discovery
                        </p>
                        <div className="flex justify-center space-x-6">
                            <Link href="/about" className="text-gray-400 hover:text-white transition-colors">
                                About
                            </Link>
                            <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors">
                                Privacy
                            </Link>
                            <Link href="/terms" className="text-gray-400 hover:text-white transition-colors">
                                Terms
                            </Link>
                            <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">
                                Contact
                            </Link>
                        </div>
                        <div className="mt-8 pt-8 border-t border-gray-800">
                            <p className="text-gray-400">
                                © 2024 ChatShop. All rights reserved.
                            </p>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
