import React from 'react';
import { motion } from 'framer-motion';
import { useChat } from '@/hooks/useChat';
import {
    PlusIcon,
    QuestionMarkCircleIcon,
    Cog6ToothIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';

interface SidebarProps {
    onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
    const { sessions, currentSession, selectSession, startNewChat } = useChat();

    return (
        <motion.aside
            className="w-64 bg-gray-50 border-r border-gray-200 h-full flex flex-col"
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.3 }}
        >
            {/* Header with Close Button for Mobile */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">ChatShop</h2>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="lg:hidden p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
                    >
                        <XMarkIcon className="w-5 h-5" />
                    </button>
                )}
            </div>

            {/* New Chat Button */}
            <div className="p-4 border-b border-gray-200">
                <button
                    onClick={() => {
                        startNewChat();
                        onClose?.();
                    }}
                    className="w-full flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                    <PlusIcon className="w-5 h-5" />
                    <span>New Chat</span>
                </button>
            </div>

            {/* Recent Chats */}
            <div className="flex-1 overflow-y-auto">
                <div className="p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Recent Chats</h4>
                    <div className="space-y-2">
                        {sessions.map((session) => (
                            <motion.button
                                key={session.id}
                                onClick={() => {
                                    selectSession(session.id);
                                    onClose?.();
                                }}
                                className={`w-full text-left px-3 py-2 rounded-lg transition-colors duration-200 ${currentSession?.id === session.id
                                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                                        : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <div className="truncate text-sm">
                                    {session.title || `Chat ${session.id.slice(0, 8)}...`}
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                    {session.messages.length} messages
                                </div>
                            </motion.button>
                        ))}

                        {sessions.length === 0 && (
                            <div className="text-center text-gray-500 text-sm py-8">
                                No chat history yet
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-gray-200">
                <div className="space-y-2">
                    <button className="w-full flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                        <QuestionMarkCircleIcon className="w-5 h-5" />
                        <span className="text-sm">Help</span>
                    </button>
                    <button className="w-full flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                        <Cog6ToothIcon className="w-5 h-5" />
                        <span className="text-sm">Settings</span>
                    </button>
                </div>
            </div>
        </motion.aside>
    );
};

export default Sidebar;
