import React from 'react';
import { motion } from 'framer-motion';

interface ChatSuggestionsProps {
    onSuggestionClick: (suggestion: string) => void;
    expanded?: boolean;
}

const suggestions = [
    {
        title: 'Grab the best deals',
        content: 'Are there any discounts on electronics?',
    },
    {
        title: 'Get personalized picks',
        content: 'Find me something within my budget',
    },
    {
        title: 'Shopping made easy',
        content: 'I need help choosing a laptop',
    },
    {
        title: 'Discover amazing products',
        content: 'What are the trending items?',
    },
];

const ChatSuggestions: React.FC<ChatSuggestionsProps> = ({ onSuggestionClick, expanded = false }) => {
    return (
        <div className={`grid gap-4 mx-auto ${expanded
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-5xl'
                : 'grid-cols-1 md:grid-cols-2 max-w-2xl'
            }`}>
            {suggestions.map((suggestion, index) => (
                <motion.button
                    key={index}
                    onClick={() => onSuggestionClick(suggestion.content)}
                    className={`text-left bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:border-blue-300 transition-all duration-200 ${expanded ? 'p-6' : 'p-4'
                        }`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <h4 className={`font-medium text-gray-900 mb-1 ${expanded ? 'text-lg' : 'text-base'
                        }`}>
                        {suggestion.title}
                    </h4>
                    <p className={`text-gray-600 ${expanded ? 'text-base' : 'text-sm'
                        }`}>
                        {suggestion.content}
                    </p>
                </motion.button>
            ))}
        </div>
    );
};

export default ChatSuggestions;
