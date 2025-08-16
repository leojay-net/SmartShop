'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function TermsPage() {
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
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">Terms of Service</h1>
                    <p className="text-gray-600">Last updated: {new Date().toLocaleDateString()}</p>
                </div>

                <div className="prose max-w-none">
                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Acceptance of Terms</h2>
                        <p className="text-gray-700 mb-4">
                            By accessing and using ChatShop AI, you accept and agree to be bound by the terms
                            and provision of this agreement.
                        </p>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Use License</h2>
                        <p className="text-gray-700 mb-4">
                            Permission is granted to temporarily use ChatShop AI for personal,
                            non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-2">
                            <li>Modify or copy the materials</li>
                            <li>Use the materials for any commercial purpose or for any public display</li>
                            <li>Attempt to reverse engineer any software contained on the website</li>
                            <li>Remove any copyright or other proprietary notations from the materials</li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">AI Assistant Usage</h2>
                        <p className="text-gray-700 mb-4">
                            Our AI shopping assistant is provided for informational purposes. While we strive for accuracy:
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-2">
                            <li>Product recommendations are suggestions only</li>
                            <li>Prices and availability may change without notice</li>
                            <li>We are not responsible for third-party product quality</li>
                            <li>Always verify product details before purchasing</li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">User Accounts</h2>
                        <p className="text-gray-700 mb-4">
                            When creating an account, you agree to:
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-2">
                            <li>Provide accurate and complete information</li>
                            <li>Maintain the security of your password</li>
                            <li>Accept responsibility for all activities under your account</li>
                            <li>Notify us immediately of any unauthorized use</li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Prohibited Uses</h2>
                        <p className="text-gray-700 mb-4">
                            You may not use our service:
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-2">
                            <li>For any unlawful purpose or to solicit unlawful acts</li>
                            <li>To violate any international, federal, provincial, or state regulations or laws</li>
                            <li>To harass, abuse, insult, harm, defame, slander, disparage, intimidate, or discriminate</li>
                            <li>To submit false or misleading information</li>
                        </ul>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Disclaimer</h2>
                        <p className="text-gray-700 mb-4">
                            The materials on ChatShop AI are provided on an &apos;as is&apos; basis. ChatShop AI makes no warranties,
                            expressed or implied, and hereby disclaims and negates all other warranties including without
                            limitation, implied warranties or conditions of merchantability, fitness for a particular purpose,
                            or non-infringement of intellectual property or other violation of rights.
                        </p>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Contact Information</h2>
                        <p className="text-gray-700">
                            If you have any questions about these Terms of Service, please contact us at{' '}
                            <a href="mailto:legal@chatshop.ai" className="text-blue-600 hover:text-blue-700">
                                legal@chatshop.ai
                            </a>
                        </p>
                    </section>
                </div>
            </motion.div>
        </div>
    );
}
