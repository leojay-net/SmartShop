'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Navigation from '@/components/layout/Navigation';
import Image from 'next/image';

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navigation variant="home" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
                        About <span className="text-blue-600">ChatShop</span>
                    </h1>
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                        We&apos;re revolutionizing the way people shop online through the power of
                        conversational AI and intelligent recommendations.
                    </p>
                </motion.div>

                {/* Mission Section */}
                <section className="mb-20">
                    <div className="bg-white rounded-2xl p-12 shadow-lg">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                            >
                                <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
                                <p className="text-lg text-gray-600 mb-6">
                                    At ChatShop, we believe shopping should be as natural as having a conversation
                                    with a knowledgeable friend. Our AI-powered platform transforms the traditional
                                    e-commerce experience into an intuitive, personalized journey.
                                </p>
                                <p className="text-lg text-gray-600">
                                    We&apos;re committed to making online shopping more accessible, efficient, and
                                    enjoyable for everyone, regardless of their technical expertise or shopping experience.
                                </p>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8, delay: 0.4 }}
                                className="relative"
                            >
                                <div className="aspect-w-16 aspect-h-9 rounded-xl overflow-hidden">
                                    <Image
                                        src="/Chatshop Icon/3d-render-talk-chat-bubbles-comment-app-icon 3.png"
                                        alt="ChatShop Mission"
                                        width={400}
                                        height={300}
                                        className="object-contain w-full h-full"
                                    />
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.6 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            What Makes Us Different
                        </h2>
                        <p className="text-lg text-gray-600">
                            Our innovative approach combines cutting-edge AI with user-centric design
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            {
                                icon: "🧠",
                                title: "Smart AI Assistant",
                                description: "Our AI understands context, preferences, and shopping behavior to provide highly relevant recommendations."
                            },
                            {
                                icon: "💬",
                                title: "Natural Conversations",
                                description: "Shop by simply describing what you need in your own words - no complex filters or categories required."
                            },
                            {
                                icon: "⚡",
                                title: "Lightning Fast",
                                description: "Get instant responses and product suggestions without waiting for page loads or search results."
                            },
                            {
                                icon: "🎯",
                                title: "Personalized Experience",
                                description: "Every interaction learns from your preferences to make future recommendations even better."
                            },
                            {
                                icon: "🔒",
                                title: "Privacy First",
                                description: "Your data is secure and private. We only use information to improve your shopping experience."
                            },
                            {
                                icon: "🌍",
                                title: "Global Marketplace",
                                description: "Access products from around the world with intelligent price comparisons and delivery options."
                            }
                        ].map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                                className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-200"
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
                </section>

                {/* Team Section */}
                <section className="mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 1.4 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Built by Experts
                        </h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Our team combines deep expertise in AI, e-commerce, and user experience
                            to create the future of online shopping.
                        </p>
                    </motion.div>

                    <div className="bg-white rounded-2xl p-12 shadow-lg text-center">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div>
                                <h3 className="text-6xl font-bold text-blue-600 mb-2">5+</h3>
                                <p className="text-gray-600">Years of AI Research</p>
                            </div>
                            <div>
                                <h3 className="text-6xl font-bold text-blue-600 mb-2">1M+</h3>
                                <p className="text-gray-600">Products in Database</p>
                            </div>
                            <div>
                                <h3 className="text-6xl font-bold text-blue-600 mb-2">99.9%</h3>
                                <p className="text-gray-600">Uptime Guarantee</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 1.8 }}
                        className="bg-blue-600 rounded-2xl p-12 text-center text-white"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            Ready to Experience the Future of Shopping?
                        </h2>
                        <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                            Join thousands of users who have already transformed their shopping experience with ChatShop.
                        </p>
                        <a
                            href="/signup"
                            className="inline-block bg-white text-blue-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transform hover:scale-105 transition-all duration-200 shadow-lg"
                        >
                            Start Shopping Now
                        </a>
                    </motion.div>
                </section>
            </div>
        </div>
    );
}
