import { create } from 'zustand';
import { AuthState, User } from '@/types';
import { authApi } from '@/services/api';
import { debugAuth } from '@/utils/auth-debug';

interface AuthStore extends AuthState {
    login: (user: User) => void;
    logout: () => void;
    setLoading: (loading: boolean) => void;
    updateUser: (user: Partial<User>) => void;
    checkAuth: () => Promise<void>;
    initialized: boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    initialized: false,

    login: (user: User) => {
        debugAuth.log('User logged in', user);
        set({
            user,
            isAuthenticated: true,
            isLoading: false,
            initialized: true  // Mark as initialized to prevent auth check
        });
    },

    logout: () => {
        debugAuth.log('User logged out');
        set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            initialized: false  // Reset initialized flag
        });
    },

    setLoading: (isLoading: boolean) => set({ isLoading }),

    updateUser: (userData: Partial<User>) =>
        set((state) => ({
            user: state.user ? { ...state.user, ...userData } : null,
        })),

    checkAuth: async () => {
        const state = get();
        if (state.initialized) {
            debugAuth.log('Auth already initialized, skipping check');
            return;
        }

        return debugAuth.preventConcurrentAuthCheck(async () => {
            debugAuth.log('Starting auth check...');
            set({ isLoading: true });

            const token = localStorage.getItem('access_token');
            if (!token) {
                debugAuth.log('No token found, user not authenticated');
                set({ isLoading: false, initialized: true });
                return;
            }

            try {
                const response = await authApi.verifyToken();
                if (response.success && response.data.valid) {
                    debugAuth.log('Token valid, setting user', response.data.user);
                    set({
                        user: response.data.user,
                        isAuthenticated: true,
                        isLoading: false,
                        initialized: true
                    });
                } else {
                    debugAuth.log('Token invalid, clearing auth');
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    set({
                        user: null,
                        isAuthenticated: false,
                        isLoading: false,
                        initialized: true
                    });
                }
            } catch (error) {
                debugAuth.log('Auth check failed', error);
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                set({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false,
                    initialized: true
                });
            }
        });
    },
}));
