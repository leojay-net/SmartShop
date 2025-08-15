import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useChatStore } from '@/store/chatStore';
import { chatApi } from '@/services/api';
import { Product, ChatMessage } from '@/types';

export const useChat = () => {
    const [isTyping, setIsTyping] = useState(false);
    const {
        messages,
        currentSession,
        sessions,
        isLoading,
        addMessage,
        createNewSession,
        setCurrentSession,
        setLoading,
        loadSessionsFromHistory,
        loadMessagesForSession,
        setMessages,
    } = useChatStore();

    // Load chat history on mount
    useEffect(() => {
        const enabled = (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true';
        if (enabled) console.log('[CHAT DEBUG][useChat] mount');
        loadChatHistory();
    }, []);

    const loadChatHistory = async () => {
        try {
            const enabled = (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true';
            if (enabled) console.log('[CHAT DEBUG][useChat] loadChatHistory:start');
            setLoading(true);
            const response = await chatApi.getChatHistory();

            if (response.success && response.data) {
                if (enabled) console.log('[CHAT DEBUG][useChat] loadChatHistory:success', { count: response.data.length });
                loadSessionsFromHistory(response.data);
            }
        } catch (error) {
            console.error('Failed to load chat history:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadSessionHistory = async (sessionId: string) => {
        try {
            setLoading(true);
            const enabled = (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true' || process.env.NODE_ENV !== 'production';
            if (enabled) console.log('[CHAT DEBUG][useChat] loadSessionHistory:start', { sessionId });

            // Get user email from API
            const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const userResponse = await fetch(`${API_BASE_URL}/v1/auth/user-info/`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`
                }
            });

            if (userResponse.ok) {
                const userData = await userResponse.json();
                const email = userData.user?.email;

                if (email) {
                    const response = await chatApi.getChatSessionHistory(email, sessionId);

                    if (response.success && response.data) {
                        const historyData = response.data;
                        const messages: ChatMessage[] = (historyData.history || []).map((msgData: any, index: number) => {
                            // Handle Google AI format with role and parts
                            let content = '';
                            let isUser = false;

                            if (msgData.role && msgData.parts) {
                                // Google AI format: { role: 'user'|'model', parts: [{ text: '...' }] }
                                isUser = msgData.role === 'user';
                                content = msgData.parts?.[0]?.text || '';
                            } else {
                                // Fallback to other formats
                                content = msgData.content || msgData.message || '';
                                isUser = msgData.isUser || msgData.is_user || msgData.role === 'user';
                            }

                            return {
                                id: `${sessionId}-${index}`,
                                content,
                                isUser,
                                timestamp: new Date(msgData.timestamp || Date.now()),
                                sessionId: sessionId,
                                products: msgData.products,
                                messageType: msgData.messageType || (msgData.products ? 'product-recommendations' : 'text')
                            };
                        });

                        loadMessagesForSession(sessionId, messages);
                    }
                }
            }
        } catch (error) {
            console.error('Failed to load session history:', error);
        } finally {
            setLoading(false);
        }
    };

    const sendMessage = async (content: string) => {
        if (!content.trim()) return;

        // Add user message immediately
        addMessage({
            content: content.trim(),
            isUser: true,
        });

        setIsTyping(true);

        try {
            const enabled = (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true';
            if (enabled) console.log('[CHAT DEBUG][useChat] sendMessage:request', { content, sessionId: currentSession?.id });
            // Call the actual backend API
            const response = await chatApi.sendMessage(content, currentSession?.id);

            if (response.success && response.data) {
                // Use real backend response
                const aiResponse = response.data.response;
                const sessionId = response.data.sessionId;
                if (enabled) console.log('[CHAT DEBUG][useChat] sendMessage:response', { aiResponseSnippet: String(aiResponse).slice(0, 140), sessionId });

                // Parse products from backend response if any
                let products = undefined;
                let parsedResponse = aiResponse;

                // Try to parse JSON if the response contains product data
                try {
                    if (aiResponse.includes('"products"') || aiResponse.includes('"title"')) {
                        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
                        if (jsonMatch) {
                            const parsed = JSON.parse(jsonMatch[0]);
                            if (parsed.products && Array.isArray(parsed.products)) {
                                products = parsed.products.map((product: any, index: number) => ({
                                    id: product.id || `product-${index}`,
                                    name: product.title || product.name || 'Unknown Product',
                                    description: product.description || '',
                                    price: parseFloat(product.price?.replace(/[^0-9.]/g, '') || '0'),
                                    image: product.image || '/placeholder-product.jpg',
                                    category: product.category || 'General',
                                    rating: product.rating || 0,
                                    inStock: product.inStock !== false,
                                    url: product.url || '',
                                    source: product.source || ''
                                }));
                            }
                            parsedResponse = parsed.message || parsed.response || aiResponse;
                        }
                    }
                } catch (parseError) {
                    console.log("Response is not JSON, treating as plain text");
                }

                // Add AI response from backend
                addMessage({
                    content: parsedResponse,
                    isUser: false,
                    sessionId: sessionId || currentSession?.id,
                    products: products,
                    messageType: products && products.length > 0 ? 'product-recommendations' : 'text',
                });

                // Update session key if we have a new one
                if (sessionId && sessionId !== currentSession?.id) {
                    // Update the current session with the backend session key
                    if (currentSession) {
                        // Update existing session
                        const updatedSession = { ...currentSession, id: sessionId };
                        setCurrentSession(updatedSession);
                        if (enabled) console.log('[CHAT DEBUG][useChat] session updated', { from: currentSession.id, to: sessionId });
                    } else {
                        // Create new session with backend session key
                        createNewSession(sessionId);
                        if (enabled) console.log('[CHAT DEBUG][useChat] session created', { sessionId });
                    }
                }
            } else {
                // Handle API failure
                console.error('API call failed:', response.message);
                toast.error(response.message || 'Failed to get response');

                addMessage({
                    content: 'Sorry, I encountered an error processing your request. Please try again.',
                    isUser: false,
                });
            }

        } catch (error: any) {
            console.error('Chat error:', error);
            toast.error('Failed to get response');

            addMessage({
                content: 'Sorry, I encountered an error. Please try again.',
                isUser: false,
            });
        } finally {
            setIsTyping(false);
        }
    };

    const startNewChat = () => {
        createNewSession();
    };

    const selectSession = async (sessionId: string) => {
        const enabled = (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true' || process.env.NODE_ENV !== 'production';
        if (enabled) console.log('[CHAT DEBUG][useChat] selectSession', { sessionId });
        const session = sessions.find(s => s.id === sessionId);
        if (session) {
            setCurrentSession(session);

            // If the session has no messages, try to load them from backend
            if (session.messages.length === 0) {
                await loadSessionHistory(sessionId);
            } else {
                setMessages(session.messages);
            }
        }
    };

    const fillInput = (text: string) => {
        return text;
    };

    return {
        messages,
        currentSession,
        sessions,
        isLoading,
        isTyping,
        sendMessage,
        startNewChat,
        selectSession,
        fillInput,
        loadChatHistory,
        loadSessionHistory,
    };
};
