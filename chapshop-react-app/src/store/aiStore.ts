import { create } from 'zustand';

export interface UserPreferences {
    categories: string[];
    priceRange: {
        min: number;
        max: number;
    };
    brands: string[];
    colors: string[];
    styles: string[];
    shoppingHistory: string[];
    wishlist: string[];
}

export interface AIAgent {
    id: string;
    name: string;
    specialty: string;
    avatar: string;
    description: string;
    isActive: boolean;
}

export interface ShoppingSession {
    id: string;
    agentId: string;
    query: string;
    preferences: Partial<UserPreferences>;
    results: any[];
    createdAt: Date;
    isActive: boolean;
}

interface AIStore {
    preferences: UserPreferences;
    availableAgents: AIAgent[];
    activeAgent: AIAgent | null;
    currentSession: ShoppingSession | null;
    isProcessing: boolean;

    // Actions
    updatePreferences: (preferences: Partial<UserPreferences>) => void;
    setActiveAgent: (agent: AIAgent) => void;
    startShoppingSession: (query: string, agentId?: string) => ShoppingSession;
    updateSessionResults: (sessionId: string, results: any[]) => void;
    endSession: (sessionId: string) => void;
    getPersonalizedRecommendations: () => Promise<any[]>;
    setProcessing: (processing: boolean) => void;
}

const defaultAgents: AIAgent[] = [
    {
        id: 'general-assistant',
        name: 'ChatShop Assistant',
        specialty: 'General Shopping',
        avatar: '/Chatshop Icon/robot-with-mobile.png',
        description: 'Your personal shopping companion for all needs',
        isActive: true
    },
    {
        id: 'fashion-stylist',
        name: 'Style Maven',
        specialty: 'Fashion & Clothing',
        avatar: '/Chatshop Icon/3d-render-talk-chat-bubbles-comment-app-icon 3.png',
        description: 'Expert in fashion trends and personal styling',
        isActive: true
    },
    {
        id: 'tech-expert',
        name: 'Tech Guru',
        specialty: 'Electronics & Gadgets',
        avatar: '/Chatshop Icon/robot-with-mobile.png',
        description: 'Specialist in the latest technology and electronics',
        isActive: true
    },
    {
        id: 'home-lifestyle',
        name: 'Home Designer',
        specialty: 'Home & Lifestyle',
        avatar: '/Chatshop Icon/3d-render-talk-chat-bubbles-comment-app-icon 3.png',
        description: 'Expert in home decor and lifestyle products',
        isActive: true
    }
];

const defaultPreferences: UserPreferences = {
    categories: [],
    priceRange: { min: 0, max: 1000 },
    brands: [],
    colors: [],
    styles: [],
    shoppingHistory: [],
    wishlist: []
};

export const useAIStore = create<AIStore>((set, get) => ({
    preferences: defaultPreferences,
    availableAgents: defaultAgents,
    activeAgent: defaultAgents[0],
    currentSession: null,
    isProcessing: false,

    updatePreferences: (newPreferences) => {
        const currentPreferences = get().preferences;
        set({
            preferences: { ...currentPreferences, ...newPreferences }
        });
    },

    setActiveAgent: (agent) => {
        set({ activeAgent: agent });
    },

    startShoppingSession: (query, agentId) => {
        const state = get();
        const agent = agentId
            ? state.availableAgents.find(a => a.id === agentId) || state.activeAgent
            : state.activeAgent;

        const session: ShoppingSession = {
            id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            agentId: agent?.id || 'general-assistant',
            query,
            preferences: state.preferences,
            results: [],
            createdAt: new Date(),
            isActive: true
        };

        set({ currentSession: session });
        return session;
    },

    updateSessionResults: (sessionId, results) => {
        const state = get();
        if (state.currentSession?.id === sessionId) {
            set({
                currentSession: {
                    ...state.currentSession,
                    results
                }
            });
        }
    },

    endSession: (sessionId) => {
        const state = get();
        if (state.currentSession?.id === sessionId) {
            set({
                currentSession: {
                    ...state.currentSession,
                    isActive: false
                }
            });
        }
    },

    getPersonalizedRecommendations: async () => {
        const state = get();
        set({ isProcessing: true });

        try {
            // Simulate AI-powered recommendations based on preferences
            const recommendations = await new Promise((resolve) => {
                setTimeout(() => {
                    resolve([
                        {
                            id: 'rec_1',
                            name: 'Recommended Product 1',
                            price: 99.99,
                            image: '/placeholder-product.jpg',
                            category: 'Electronics',
                            rating: 4.5,
                            inStock: true,
                            reason: 'Based on your tech preferences'
                        },
                        {
                            id: 'rec_2',
                            name: 'Recommended Product 2',
                            price: 149.99,
                            image: '/placeholder-product.jpg',
                            category: 'Fashion',
                            rating: 4.2,
                            inStock: true,
                            reason: 'Matches your style preferences'
                        }
                    ]);
                }, 1000);
            });

            set({ isProcessing: false });
            return recommendations as any[];
        } catch (error) {
            console.error('Failed to get recommendations:', error);
            set({ isProcessing: false });
            return [];
        }
    },

    setProcessing: (processing) => {
        set({ isProcessing: processing });
    }
}));
