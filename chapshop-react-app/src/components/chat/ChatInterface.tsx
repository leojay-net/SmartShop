import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '@/hooks/useChat';
import { PaperAirplaneIcon } from '@heroicons/react/24/outline';
import ChatSuggestions from './ChatSuggestions';
import ChatMessage from './ChatMessage';

interface ChatInterfaceProps {
    compact?: boolean;
    onClose?: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ compact = false, onClose }) => {
    const [inputValue, setInputValue] = useState('');
    const { messages, sendMessage, isTyping, fillInput } = useChat();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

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

        // Debug
        try {
            const enabled = (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true' || process.env.NODE_ENV !== 'production';
            if (enabled) console.log('[CHAT DEBUG][ChatInterface] submit', { inputLength: text.length });
        } catch { }

        // Clear input immediately and reset height
        setInputValue('');
        if (textareaRef.current) {
            textareaRef.current.style.height = compact ? '36px' : '48px';
        }

        // Send message without waiting to clear the UI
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

    return (
        <div className="flex flex-col h-full bg-white min-h-0">
            {/* Chat Header */}
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                {messages.length === 0 ? (
                    <div className={`flex-1 flex flex-col items-center justify-center ${compact ? 'p-4' : 'p-8'} overflow-y-auto`}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-center"
                        >
                            <h3 className={`font-semibold text-gray-900 mb-4 ${compact ? 'text-lg' : 'text-2xl'}`}>
                                Hello, how can I help you today?
                            </h3>
                            {!compact && <ChatSuggestions onSuggestionClick={handleSuggestionClick} />}
                            {compact && (
                                <p className="text-sm text-gray-600">
                                    Ask me about products, prices, or shopping advice!
                                </p>
                            )}
                        </motion.div>
                    </div>
                ) : (
                    <div className={`flex-1 overflow-y-auto space-y-4 chat-messages-container ${compact ? 'p-3' : 'p-6'} min-h-0`}>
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
                <div className={`border-t border-gray-200 flex-shrink-0 ${compact ? 'p-3' : 'p-4'}`}>
                    <form onSubmit={handleSubmit} className="flex items-end space-x-2">
                        <div className="flex-1 relative">
                            <textarea
                                ref={textareaRef}
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Start a chat..."
                                className={`w-full border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 max-h-32 ${compact ? 'px-3 py-2 text-sm' : 'px-4 py-3'
                                    }`}
                                rows={1}
                                style={{
                                    minHeight: compact ? '36px' : '48px',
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
                            className={`bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200 ${compact ? 'p-2' : 'p-3'
                                }`}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <PaperAirplaneIcon className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
                        </motion.button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ChatInterface;
