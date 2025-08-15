import { create } from 'zustand';
import { ChatState, ChatSession, ChatMessage } from '@/types';

interface ChatStore extends ChatState {
    addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
    createNewSession: (sessionId?: string) => void;
    setCurrentSession: (session: ChatSession | null) => void;
    updateSession: (sessionId: string, updates: Partial<ChatSession>) => void;
    deleteSession: (sessionId: string) => void;
    setLoading: (loading: boolean) => void;
    clearMessages: () => void;
    loadSessionsFromHistory: (historyData: any[]) => void;
    loadMessagesForSession: (sessionId: string, messages: ChatMessage[]) => void;
    setMessages: (messages: ChatMessage[]) => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
    currentSession: null,
    sessions: [],
    isLoading: false,
    messages: [],

    addMessage: (messageData) => {
        const message: ChatMessage = {
            ...messageData,
            id: crypto.randomUUID(),
            timestamp: new Date(),
        };

        set((state) => {
            // If no current session, create one
            let currentSession = state.currentSession;
            if (!currentSession) {
                currentSession = {
                    id: messageData.sessionId || crypto.randomUUID(),
                    title: messageData.isUser ? messageData.content.slice(0, 30) + '...' : 'New Chat',
                    messages: [],
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
            }

            const updatedSession = {
                ...currentSession,
                messages: [...currentSession.messages, message],
                updatedAt: new Date(),
                title: currentSession.messages.length === 0 && messageData.isUser
                    ? messageData.content.slice(0, 30) + (messageData.content.length > 30 ? '...' : '')
                    : currentSession.title
            };

            return {
                messages: [...state.messages, message],
                currentSession: updatedSession,
                sessions: state.sessions.find(s => s.id === updatedSession.id)
                    ? state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s)
                    : [updatedSession, ...state.sessions],
            };
        });
    },

    createNewSession: (sessionId?: string) => {
        const newSession: ChatSession = {
            id: sessionId || crypto.randomUUID(),
            title: 'New Chat',
            messages: [],
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        set((state) => ({
            currentSession: newSession,
            sessions: [newSession, ...state.sessions],
            messages: [],
        }));
    },

    setCurrentSession: (session) => {
        set({
            currentSession: session,
            messages: session?.messages || [],
        });
    },

    updateSession: (sessionId, updates) => {
        set((state) => ({
            sessions: state.sessions.map((session) =>
                session.id === sessionId ? { ...session, ...updates } : session
            ),
            currentSession:
                state.currentSession?.id === sessionId
                    ? { ...state.currentSession, ...updates }
                    : state.currentSession,
        }));
    },

    deleteSession: (sessionId) => {
        set((state) => ({
            sessions: state.sessions.filter((session) => session.id !== sessionId),
            currentSession:
                state.currentSession?.id === sessionId ? null : state.currentSession,
            messages: state.currentSession?.id === sessionId ? [] : state.messages,
        }));
    },

    setLoading: (isLoading) => set({ isLoading }),

    clearMessages: () => set({ messages: [] }),

    loadSessionsFromHistory: (historyData) => {
        const sessions: ChatSession[] = historyData.map((sessionData) => {
            const messages: ChatMessage[] = (sessionData.history || []).map((msgData: any, index: number) => {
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
                    id: `${sessionData.session_key}-${index}`,
                    content,
                    isUser,
                    timestamp: new Date(msgData.timestamp || sessionData.created_at || Date.now()),
                    sessionId: sessionData.session_key,
                    products: msgData.products,
                    messageType: msgData.messageType || (msgData.products ? 'product-recommendations' : 'text')
                };
            });

            // Get the first user message as the title
            const firstUserMessage = messages.find(m => m.isUser);
            const title = firstUserMessage
                ? (firstUserMessage.content.length > 30
                    ? firstUserMessage.content.slice(0, 30) + '...'
                    : firstUserMessage.content)
                : 'Chat Session';

            return {
                id: sessionData.session_key,
                title,
                messages,
                createdAt: new Date(sessionData.created_at || Date.now()),
                updatedAt: new Date(sessionData.updated_at || Date.now()),
            };
        });

        set({ sessions });
    },

    loadMessagesForSession: (sessionId, messages) => {
        set((state) => {
            const session = state.sessions.find(s => s.id === sessionId);
            if (session) {
                const updatedSession = { ...session, messages };
                return {
                    sessions: state.sessions.map(s => s.id === sessionId ? updatedSession : s),
                    currentSession: state.currentSession?.id === sessionId ? updatedSession : state.currentSession,
                    messages: state.currentSession?.id === sessionId ? messages : state.messages,
                };
            }
            return state;
        });
    },

    setMessages: (messages) => {
        set((state) => ({
            messages,
            currentSession: state.currentSession ? {
                ...state.currentSession,
                messages
            } : null
        }));
    },
}));
