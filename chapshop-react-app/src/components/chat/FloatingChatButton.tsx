'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import ExpandableChatInterface from '@/components/chat/ExpandableChatInterface';

export default function FloatingChatButton() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    // Hide the floating button on the chat page
    if (pathname === '/chat') {
        return null;
    }

    return (
        <>
            {/* Floating Chat Button */}
            <button
                onClick={() => {
                    try {
                        const enabled = (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true' || process.env.NODE_ENV !== 'production';
                        if (enabled) console.log('[CHAT DEBUG][FloatingChatButton] open');
                    } catch { }
                    setIsOpen(true);
                }}
                className={`fixed bottom-6 right-6 z-50 p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 animate-pulse hover:animate-none ${isOpen ? 'hidden' : 'block'
                    }`}
                style={{ zIndex: 50 }}
            >
                <ChatBubbleLeftRightIcon className="w-6 h-6" />
                <span className="sr-only">Open chat</span>
            </button>

            {/* Expandable Chat Interface */}
            <ExpandableChatInterface
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
            />
        </>
    );
}
