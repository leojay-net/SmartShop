import React from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { ChatMessage as ChatMessageType } from '@/types';
import { useCartStore } from '@/store/cartStore';
import { StarIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatMessageProps {
    message: ChatMessageType;
    isLatest?: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLatest }) => {
    const { addItem } = useCartStore();

    const handleAddToCart = (product: any) => {
        addItem(product);
        toast.success(`${product.name} added to cart!`);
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
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex ${message.isUser ? 'justify-end' : 'justify-start'} mb-4`}
        >
            <div
                className={`flex max-w-[80%] ${message.isUser ? 'flex-row-reverse' : 'flex-row'
                    } items-start space-x-3`}
            >
                {/* Avatar */}
                <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full ${message.isUser ? 'ml-3' : 'mr-3'
                        }`}
                >
                    {message.isUser ? (
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-medium">U</span>
                        </div>
                    ) : (
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                            <Image
                                src="/Chatshop Icon/robot-with-mobile.png"
                                alt="AI Assistant"
                                width={24}
                                height={24}
                                className="object-contain"
                            />
                        </div>
                    )}
                </div>

                {/* Message Content */}
                <div
                    className={`${message.isUser
                        ? 'bg-blue-600 text-white rounded-2xl rounded-br-md px-4 py-3'
                        : 'bg-gray-100 text-gray-900 rounded-2xl rounded-bl-md px-4 py-3'
                        }`}
                >
                    {message.isUser ? (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    ) : (
                        <div className="prose prose-sm max-w-none prose-p:my-2 prose-ul:list-disc prose-li:my-1 prose-strong:font-semibold prose-headings:mt-3 prose-headings:mb-2 prose-a:text-blue-600 prose-a:underline">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                        </div>
                    )}

                    {/* Product Cards for AI responses */}
                    {!message.isUser && message.products && message.products.length > 0 && (
                        <div className="mt-4 space-y-3">
                            {message.products.map((product) => (
                                <motion.div
                                    key={product.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.2 }}
                                    className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
                                >
                                    <div className="flex space-x-3">
                                        <div className="flex-shrink-0">
                                            <Image
                                                src={product.image}
                                                alt={product.name}
                                                width={80}
                                                height={80}
                                                className="rounded-lg object-cover"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = '/Chatshop Icon/3d-render-talk-chat-bubbles-comment-app-icon 3.png';
                                                }}
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-medium text-gray-900 truncate">
                                                {product.name}
                                            </h4>
                                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                                                {product.description}
                                            </p>
                                            {product.rating && (
                                                <div className="mt-2">
                                                    {renderStars(product.rating)}
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between mt-3">
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-lg font-bold text-gray-900">
                                                        {(() => {
                                                            const priceNum = typeof product.price === 'number'
                                                                ? product.price
                                                                : parseFloat(String(product.price).replace(/[^0-9.]/g, '')) || 0;
                                                            return `$${priceNum.toFixed(2)}`;
                                                        })()}
                                                    </span>
                                                    <span className={`text-xs px-2 py-1 rounded-full ${product.inStock
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                        }`}>
                                                        {product.inStock ? 'In Stock' : 'Out of Stock'}
                                                    </span>
                                                </div>
                                                <button
                                                    onClick={() => handleAddToCart(product)}
                                                    disabled={!product.inStock}
                                                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-200 ${product.inStock
                                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                        }`}
                                                >
                                                    <ShoppingCartIcon className="w-3.5 h-3.5" />
                                                    <span>Add to Cart</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    <div
                        className={`mt-2 text-xs ${message.isUser ? 'text-blue-100' : 'text-gray-500'
                            }`}
                    >
                        {message.timestamp.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                        })}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default ChatMessage;
