'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8"
            >
                <div className="mb-8">
                    <Link
                        href="/"
                        className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
                    >
                        ← Back to Home
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
                    <p className="text-gray-600">Last updated: {new Date().toLocaleDateString()}</p>
                </div>

                <div className="prose max-w-none">
                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Information We Collect</h2>
                        <p className="text-gray-700 mb-4">
                            At ChatShop AI, we collect information to provide you with a better shopping experience.
                            This includes:
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-2">
                            <li>Account information (name, email, password)</li>
                            <li>Shopping preferences and search history</li>
                            <li>Chat interactions with our AI assistant</li>
                            <li>Device and browser information</li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">How We Use Your Information</h2>
                        <p className="text-gray-700 mb-4">
                            We use your information to:
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-2">
                            <li>Provide personalized product recommendations</li>
                            <li>Improve our AI assistant&apos;s responses</li>
                            <li>Process orders and transactions</li>
                            <li>Send important updates about your account</li>
                            <li>Enhance our services and user experience</li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Security</h2>
                        <p className="text-gray-700 mb-4">
                            We implement appropriate security measures to protect your personal information
                            against unauthorized access, alteration, disclosure, or destruction.
                        </p>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Your Rights</h2>
                        <p className="text-gray-700 mb-4">
                            You have the right to:
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-2">
                            <li>Access your personal data</li>
                            <li>Correct inaccurate information</li>
                            <li>Delete your account and data</li>
                            <li>Opt-out of marketing communications</li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Contact Us</h2>
                        <p className="text-gray-700">
                            If you have any questions about this Privacy Policy, please contact us at{' '}
                            <a href="mailto:privacy@chatshop.ai" className="text-blue-600 hover:text-blue-700">
                                privacy@chatshop.ai
                            </a>
                        </p>
                    </section>
                </div>
            </motion.div>
        </div>
    );
}
