'use client';

import React, { useState } from 'react';
import Navigation from '@/components/layout/Navigation';
import Sidebar from '@/components/layout/Sidebar';
import ChatInterface from '@/components/chat/ChatInterface';
import { Bars3Icon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

export default function ChatPage() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
            <Navigation variant="app" />
            <div className="flex-1 flex overflow-hidden relative min-h-0">
                {/* Desktop Sidebar */}
                <div className="hidden lg:block">
                    <Sidebar />
                </div>

                {/* Mobile Sidebar Overlay */}
                <AnimatePresence>
                    {isSidebarOpen && (
                        <>
                            {/* Backdrop */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                                onClick={() => setIsSidebarOpen(false)}
                            />
                            {/* Mobile Sidebar */}
                            <motion.div
                                initial={{ x: -300 }}
                                animate={{ x: 0 }}
                                exit={{ x: -300 }}
                                transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                                className="fixed left-0 top-0 bottom-0 z-50 lg:hidden"
                            >
                                <Sidebar onClose={() => setIsSidebarOpen(false)} />
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>

                {/* Main Content */}
                <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                    {/* Mobile Menu Button */}
                    <div className="lg:hidden flex items-center p-4 border-b border-gray-200 bg-white flex-shrink-0">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                        >
                            <Bars3Icon className="w-6 h-6" />
                        </button>
                        <h1 className="ml-3 text-lg font-semibold text-gray-900">ChatShop Assistant</h1>
                    </div>

                    {/* Full Screen Chat Interface */}
                    <div className="flex-1 min-h-0 overflow-hidden">
                        <ChatInterface />
                    </div>
                </div>
            </div>
        </div>
    );
}
