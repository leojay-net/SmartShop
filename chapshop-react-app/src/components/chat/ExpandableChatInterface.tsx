'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '@/hooks/useChat';
import {
    PaperAirplaneIcon,
    XMarkIcon,
    ArrowsPointingOutIcon,
    ArrowsPointingInIcon,
    ChatBubbleLeftRightIcon,
    ArrowTopRightOnSquareIcon
} from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';
import ChatSuggestions from './ChatSuggestions';
import ChatMessage from './ChatMessage';

interface ExpandableChatInterfaceProps {
    isOpen: boolean;
    onClose: () => void;
    onToggleExpand?: () => void;
}

const ExpandableChatInterface: React.FC<ExpandableChatInterfaceProps> = ({
    isOpen,
    onClose,
    onToggleExpand
}) => {
    const [inputValue, setInputValue] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);
    const { messages, sendMessage, isTyping } = useChat();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const router = useRouter();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const text = inputValue.trim();
        if (!text) return;
        try {
            const enabled = (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true' || process.env.NODE_ENV !== 'production';
            if (enabled) console.log('[CHAT DEBUG][ExpandableChatInterface] submit', { inputLength: text.length });
        } catch { }
        // Clear immediately and reset height
        setInputValue('');
        if (textareaRef.current) {
            textareaRef.current.style.height = isExpanded ? '56px' : '36px';
        }
        await sendMessage(text);
    };

    const handleSuggestionClick = (suggestion: string) => {
        setInputValue(suggestion);
        textareaRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleToggleExpand = () => {
        setIsExpanded(!isExpanded);
        try {
            const enabled = (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true' || process.env.NODE_ENV !== 'production';
            if (enabled) console.log('[CHAT DEBUG][ExpandableChatInterface] toggleExpand', { isExpanded: !isExpanded });
        } catch { }
        onToggleExpand?.();
    };

    const handleOpenFullChat = () => {
        router.push('/chat');
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`fixed inset-0 z-[60] flex ${isExpanded
                    ? 'items-center justify-center p-4'
                    : 'items-end justify-end p-4 sm:p-6'
                    }`}
                style={{ zIndex: 60 }}
            >
                {/* Backdrop */}
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/50"
                        onClick={() => setIsExpanded(false)}
                    />
                )}

                {/* Chat Container */}
                <motion.div
                    layout
                    initial={{
                        scale: 0.95,
                        opacity: 0,
                        x: isExpanded ? 0 : 20,
                        y: isExpanded ? 0 : 20
                    }}
                    animate={{
                        scale: 1,
                        opacity: 1,
                        x: 0,
                        y: 0
                    }}
                    exit={{
                        scale: 0.95,
                        opacity: 0,
                        x: isExpanded ? 0 : 20,
                        y: isExpanded ? 0 : 20
                    }}
                    transition={{ type: "spring", duration: 0.3 }}
                    className={`bg-white rounded-lg shadow-2xl flex flex-col relative z-10 ${isExpanded
                        ? 'w-full max-w-4xl h-[90vh]'
                        : 'w-full max-w-md h-96 sm:h-[500px]'
                        }`}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
                        <div className="flex items-center space-x-2">
                            <ChatBubbleLeftRightIcon className="w-5 h-5" />
                            <h3 className="font-semibold">
                                {isExpanded ? 'SmartShop Assistant - Full View' : 'Shopping Assistant'}
                            </h3>
                        </div>

                        <div className="flex items-center space-x-2">
                            {/* Open Full Chat Button */}
                            <button
                                onClick={handleOpenFullChat}
                                className="p-1 hover:bg-white/20 rounded transition-colors"
                                title="Open Full Chat"
                            >
                                <ArrowTopRightOnSquareIcon className="w-5 h-5" />
                            </button>

                            {/* Expand/Collapse Button */}
                            <button
                                onClick={handleToggleExpand}
                                className="p-1 hover:bg-white/20 rounded transition-colors"
                                title={isExpanded ? 'Collapse' : 'Expand'}
                            >
                                {isExpanded ? (
                                    <ArrowsPointingInIcon className="w-5 h-5" />
                                ) : (
                                    <ArrowsPointingOutIcon className="w-5 h-5" />
                                )}
                            </button>

                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="p-1 hover:bg-white/20 rounded transition-colors"
                                title="Close"
                            >
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Chat Content */}
                    <div className="flex-1 flex flex-col overflow-hidden min-h-0">
                        {messages.length === 0 ? (
                            <div className={`flex-1 flex flex-col items-center justify-center overflow-y-auto ${isExpanded ? 'p-8' : 'p-4'
                                }`}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5 }}
                                    className="text-center"
                                >
                                    <h3 className={`font-semibold text-gray-900 mb-4 ${isExpanded ? 'text-3xl' : 'text-lg'
                                        }`}>
                                        Hello, how can I help you today?
                                    </h3>

                                    {isExpanded && (
                                        <p className="text-gray-600 mb-6 text-lg">
                                            I&apos;m your AI shopping assistant. Ask me about products, prices, recommendations, or anything shopping-related!
                                        </p>
                                    )}

                                    <ChatSuggestions
                                        onSuggestionClick={handleSuggestionClick}
                                        expanded={isExpanded}
                                    />

                                    {!isExpanded && (
                                        <p className="text-sm text-gray-600 mt-4">
                                            Ask me about products, prices, or shopping advice!
                                        </p>
                                    )}
                                </motion.div>
                            </div>
                        ) : (
                            <div className={`flex-1 overflow-y-auto space-y-4 chat-messages-container min-h-0 ${isExpanded ? 'p-6' : 'p-3'
                                }`}>
                                <AnimatePresence>
                                    {messages.map((message, index) => (
                                        <ChatMessage
                                            key={message.id || index}
                                            message={message}
                                            isLatest={index === messages.length - 1}
                                        />
                                    ))}
                                </AnimatePresence>

                                {isTyping && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        className="flex items-center space-x-2 p-4"
                                    >
                                        <div className="flex items-center space-x-2">
                                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                                                <div className="w-4 h-4 rounded-full bg-gray-400"></div>
                                            </div>
                                            <div className="flex space-x-1">
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                <div ref={messagesEndRef} />
                            </div>
                        )}

                        {/* Input Area */}
                        <div className={`border-t border-gray-200 ${isExpanded ? 'p-6' : 'p-3'}`}>
                            <form onSubmit={handleSubmit} className="flex items-end space-x-2">
                                <div className="flex-1 relative">
                                    <textarea
                                        ref={textareaRef}
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Start a chat..."
                                        className={`w-full border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 max-h-32 ${isExpanded ? 'px-4 py-3 text-base' : 'px-3 py-2 text-sm'
                                            }`}
                                        rows={1}
                                        style={{
                                            minHeight: isExpanded ? '56px' : '36px',
                                            height: 'auto',
                                        }}
                                        onInput={(e) => {
                                            const target = e.target as HTMLTextAreaElement;
                                            target.style.height = 'auto';
                                            target.style.height = `${Math.min(target.scrollHeight, 128)}px`;
                                        }}
                                    />
                                </div>
                                <motion.button
                                    type="submit"
                                    disabled={!inputValue.trim() || isTyping}
                                    className={`bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200 ${isExpanded ? 'p-4' : 'p-2'
                                        }`}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <PaperAirplaneIcon className={isExpanded ? 'w-6 h-6' : 'w-4 h-4'} />
                                </motion.button>
                            </form>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default ExpandableChatInterface;
