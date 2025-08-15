import axios from 'axios';
import { ApiResponse, LoginCredentials, SignupCredentials, User, ChatMessage } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: false,
    timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Track if refresh is in progress to prevent multiple concurrent refresh requests
let isRefreshing = false;
let failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (error?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(({ resolve, reject }) => {
        if (error) {
            reject(error);
        } else {
            resolve(token);
        }
    });

    failedQueue = [];
};

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Don't retry refresh token requests to avoid infinite loops
        if (originalRequest.url?.includes('/token/refresh/')) {
            console.log('[API DEBUG] Refresh token request failed, not retrying');
            return Promise.reject(error);
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
            console.log('[API DEBUG] 401 Error detected, attempting token refresh...');

            // If the endpoint is user-info, don't attempt refresh; anonymous users will commonly hit 401 here.
            if (originalRequest.url?.includes('/v1/auth/user-info/')) {
                console.log('[API DEBUG] 401 on /v1/auth/user-info/ - skipping refresh (anonymous allowed)');
                return Promise.reject(error);
            }

            if (isRefreshing) {
                console.log('[API DEBUG] Refresh already in progress, queueing request...');
                // If refresh is already in progress, queue this request
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(token => {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return api(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
                try {
                    console.log('[API DEBUG] Attempting token refresh...');
                    const response = await api.post('/v1/auth/token/refresh/', {
                        refresh: refreshToken
                    });
                    const { access } = response.data;
                    localStorage.setItem('access_token', access);

                    console.log('[API DEBUG] Token refresh successful');
                    processQueue(null, access);

                    // Retry original request
                    originalRequest.headers.Authorization = `Bearer ${access}`;
                    return api(originalRequest);
                } catch (refreshError) {
                    console.log('[API DEBUG] Token refresh failed', refreshError);
                    processQueue(refreshError, null);
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');

                    // Refined redirect logic: only redirect when we came from a protected route attempt
                    const isWalletAuth = localStorage.getItem('wallet_auth_mode') === 'true';
                    const path = window.location.pathname;
                    const publicPaths = ['/', '/marketplace', '/login', '/signup'];
                    const hadAccessToken = !!refreshToken; // implies user previously logged in
                    if (!isWalletAuth && hadAccessToken && !publicPaths.includes(path)) {
                        window.location.href = '/login';
                    }
                    return Promise.reject(refreshError);
                } finally {
                    isRefreshing = false;
                }
            } else {
                console.log('[API DEBUG] No refresh token available');
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');

                // Refined redirect logic when no refresh token: avoid redirecting from public pages or wallet auth sessions
                const isWalletAuth = localStorage.getItem('wallet_auth_mode') === 'true';
                const path = window.location.pathname;
                const publicPaths = ['/', '/marketplace', '/login', '/signup'];
                // Only redirect if not wallet auth, not already on login, not on a public page, and we had previously tried an authenticated call
                if (!isWalletAuth && !publicPaths.includes(path) && !path.includes('/login')) {
                    window.location.href = '/login';
                }
                // Ensure we clear refresh state and unblock queued requests
                isRefreshing = false;
                processQueue(error, null);
                return Promise.reject(error);
            }
        }
        return Promise.reject(error);
    }
);

export const authApi = {
    login: async (credentials: LoginCredentials): Promise<ApiResponse<{ user: User; access_token: string; refresh_token: string }>> => {
        try {
            const response = await api.post('/v1/auth/login/', credentials);

            // Backend returns 'access' and 'refresh', but we need 'access_token' and 'refresh_token'
            const { user, access, refresh } = response.data;

            // Validate that we received the required data
            if (!user || !access || !refresh) {
                console.error('[API] Login response missing required data:', response.data);
                return {
                    data: null as any,
                    message: 'Login response incomplete. Please try again.',
                    success: false
                };
            }

            // Store tokens with the correct keys
            localStorage.setItem('access_token', access);
            localStorage.setItem('refresh_token', refresh);

            return {
                data: {
                    user,
                    access_token: access,
                    refresh_token: refresh
                },
                message: response.data.message || 'Login successful',
                success: true
            };
        } catch (error: any) {
            console.error('[API] Login error:', error);

            // Handle different types of authentication errors
            let errorMessage = 'Login failed. Please try again.';

            if (error.response) {
                const status = error.response.status;
                const data = error.response.data;

                if (status === 401) {
                    errorMessage = data?.message || data?.detail || 'Invalid email or password.';
                } else if (status === 400) {
                    errorMessage = data?.message || data?.detail || 'Please check your login credentials.';
                } else if (status === 429) {
                    errorMessage = 'Too many login attempts. Please try again later.';
                } else if (status >= 500) {
                    errorMessage = 'Server error. Please try again later.';
                } else {
                    errorMessage = data?.message || data?.detail || errorMessage;
                }
            } else if (error.request) {
                errorMessage = 'Network error. Please check your connection and try again.';
            }

            return {
                data: null as any,
                message: errorMessage,
                success: false
            };
        }
    },

    signup: async (credentials: SignupCredentials): Promise<ApiResponse<{ user: User; access_token: string; refresh_token: string }>> => {
        try {
            const response = await api.post('/v1/auth/signup/', {
                email: credentials.email,
                password1: credentials.password,
                password2: credentials.confirmPassword,
                first_name: credentials.firstName,
                last_name: credentials.lastName
            });

            // Backend returns 'access' and 'refresh', but we need 'access_token' and 'refresh_token'
            const { user, access, refresh } = response.data;

            if (access && refresh) {
                localStorage.setItem('access_token', access);
                localStorage.setItem('refresh_token', refresh);
            }

            return {
                data: {
                    user,
                    access_token: access,
                    refresh_token: refresh
                },
                message: response.data.message || 'Registration successful',
                success: true
            };
        } catch (error: any) {
            return {
                data: null as any,
                message: error.response?.data?.message || 'Registration failed',
                success: false
            };
        }
    },

    logout: async (): Promise<ApiResponse<null>> => {
        try {
            await api.post('/v1/auth/logout/');
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            return {
                data: null,
                message: 'Logout successful',
                success: true
            };
        } catch (error: any) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            return {
                data: null,
                message: 'Logout completed',
                success: true
            };
        }
    },

    getProfile: async (): Promise<ApiResponse<User>> => {
        try {
            const response = await api.get('/v1/auth/user-info/');
            return {
                data: response.data.user,
                message: 'Profile retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: null as any,
                message: error.response?.data?.message || 'Failed to get profile',
                success: false
            };
        }
    },

    verifyEmail: async (key: string): Promise<ApiResponse<{ message: string }>> => {
        try {
            const response = await api.post('/v1/auth/verify-email/', { key });
            return {
                data: { message: response.data.message },
                message: response.data.message || 'Email verified successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: null as any,
                message: error.response?.data?.message || 'Email verification failed',
                success: false
            };
        }
    },

    resendVerificationEmail: async (email: string): Promise<ApiResponse<{ message: string }>> => {
        try {
            const response = await api.post('/v1/auth/resend-verification/', { email });
            return {
                data: { message: response.data.message },
                message: response.data.message || 'Verification email sent',
                success: true
            };
        } catch (error: any) {
            return {
                data: null as any,
                message: error.response?.data?.message || 'Failed to send verification email',
                success: false
            };
        }
    },

    verifyToken: async (): Promise<ApiResponse<{ valid: boolean; user: User }>> => {
        try {
            const response = await api.post('/v1/auth/verify-token/');
            return {
                data: response.data,
                message: 'Token valid',
                success: true
            };
        } catch (error: any) {
            return {
                data: { valid: false, user: null as any },
                message: 'Token invalid',
                success: false
            };
        }
    },

    // Wallet Authentication Methods
    getAuthNonce: async (address: string): Promise<ApiResponse<{ nonce: string }>> => {
        try {
            const response = await api.post('/v1/auth/wallet/nonce/', { address });
            return {
                data: response.data,
                message: 'Nonce generated successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: null as any,
                message: error.response?.data?.message || 'Failed to get authentication nonce',
                success: false
            };
        }
    },

    verifyWalletSignature: async (payload: {
        address: string;
        message: string;
        signature: string;
        nonce: string;
    }): Promise<ApiResponse<{ user: User; access_token: string; refresh_token: string }>> => {
        try {
            const response = await api.post('/v1/auth/wallet/verify/', payload);

            const { user, access, refresh } = response.data;

            return {
                data: {
                    user,
                    access_token: access,
                    refresh_token: refresh
                },
                message: response.data.message || 'Wallet authentication successful',
                success: true
            };
        } catch (error: any) {
            return {
                data: null as any,
                message: error.response?.data?.message || 'Wallet authentication failed',
                success: false
            };
        }
    },
};

export const chatApi = {
    sendMessage: async (message: string, sessionId?: string): Promise<ApiResponse<{ response: string; sessionId: string }>> => {
        try {
            const dbg = (...args: any[]) => {
                try {
                    const enabled = (process.env.NODE_ENV !== 'production') || (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true';
                    if (enabled) console.log('[CHAT DEBUG][chatApi.sendMessage]', ...args);
                } catch { }
            };

            dbg('start', { message, sessionId });
            // Try to get user info to obtain email for the chat. If unauthenticated, fall back to an anonymous email.
            let email = 'anonymous@smartshop.com';
            try {
                dbg('requesting user-info (via fetch to avoid interceptors)');
                const token = (typeof window !== 'undefined') ? window.localStorage.getItem('access_token') : null;
                const res = await fetch(`${API_BASE_URL}/v1/auth/user-info/`, {
                    headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                });
                if (res.ok) {
                    const data = await res.json();
                    email = data?.user?.email || email;
                    dbg('user-info ok', { email });
                } else {
                    dbg('user-info non-200', { status: res.status });
                }
            } catch (userErr) {
                // Not authenticated or user-info failed — proceed as anonymous
                dbg('user-info unavailable, proceeding as anonymous chat');
            }

            const payload = {
                input: message,
                email: email,
                session_key: sessionId || ''
            };
            dbg('posting to /v1/chat/product-chat/', { payload });
            const response = await api.post('/v1/chat/product-chat/', payload);

            // Transform Django response to match frontend expectations
            dbg('response status', response.status);
            dbg('response data keys', Object.keys(response?.data || {}));
            return {
                data: {
                    response: response.data.ai_response || response.data.message || 'No response',
                    sessionId: response.data.session_key || sessionId || 'new-session'
                },
                message: 'Success',
                success: true
            };
        } catch (error: any) {
            const status = error?.response?.status;
            const data = error?.response?.data;
            console.error('Chat API error:', status, data || error?.message || error);
            return {
                data: null as any,
                message: error.response?.data?.message || 'Failed to send message',
                success: false
            };
        }
    },

    getChatHistory: async (email?: string): Promise<ApiResponse<any[]>> => {
        try {
            const dbg = (...args: any[]) => {
                try {
                    const enabled = (process.env.NODE_ENV !== 'production') || (typeof window !== 'undefined' && window?.localStorage?.getItem('CHAT_DEBUG') === '1') || process.env.NEXT_PUBLIC_CHAT_DEBUG === 'true';
                    if (enabled) console.log('[CHAT DEBUG][chatApi.getChatHistory]', ...args);
                } catch { }
            };
            dbg('start', { email });
            let userEmail = email;
            if (!userEmail) {
                // Try to get current user's email
                try {
                    dbg('requesting user-info (via fetch to avoid interceptors)');
                    const token = (typeof window !== 'undefined') ? window.localStorage.getItem('access_token') : null;
                    const res = await fetch(`${API_BASE_URL}/v1/auth/user-info/`, {
                        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                    });
                    if (res.ok) {
                        const data = await res.json();
                        userEmail = data?.user?.email;
                        dbg('user-info ok', { userEmail });
                    } else {
                        dbg('user-info non-200', { status: res.status });
                    }
                } catch (userInfoErr) {
                    // Not authenticated — return empty history instead of failing
                    dbg('user-info failed; returning empty history');
                    return {
                        data: [],
                        message: 'Anonymous user - no chat history',
                        success: true
                    };
                }
            }

            if (!userEmail) {
                dbg('no user email available');
                return {
                    data: [],
                    message: 'No user email available',
                    success: true
                };
            }

            dbg('requesting history by email', { userEmail });
            const response = await api.get(`/v1/chat/chats/by-email/${userEmail}/`);
            dbg('history response status', response.status);
            return {
                data: response.data || [],
                message: 'Success',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get chat history',
                success: false
            };
        }
    },

    getChatSessionHistory: async (email: string, sessionKey: string): Promise<ApiResponse<any>> => {
        try {
            const response = await api.get(`/v1/chat/chats/by-session/${email}/${sessionKey}/`);
            return {
                data: response.data?.[0] || null,
                message: 'Success',
                success: true
            };
        } catch (error: any) {
            return {
                data: null,
                message: error.response?.data?.message || 'Failed to get session history',
                success: false
            };
        }
    },

    createSession: async (): Promise<ApiResponse<{ sessionId: string }>> => {
        // Generate a simple session ID for now
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        return {
            data: { sessionId },
            message: 'Session created',
            success: true
        };
    },
};

// Marketplace API
export const marketplaceApi = {
    // External API-based methods (Primary - uses external APIs)
    searchProducts: async (params: {
        search?: string;
        category?: string;
        source?: string;
        page?: number;
        ordering?: string;
    }) => {
        try {
            const queryParams = new URLSearchParams();
            if (params.search) queryParams.append('search', params.search);
            if (params.category) queryParams.append('category', params.category);
            if (params.source) queryParams.append('source', params.source);
            if (params.page) queryParams.append('page', params.page.toString());
            if (params.ordering) queryParams.append('ordering', params.ordering);

            const response = await api.get(`/v1/marketplace/external/search/?${queryParams.toString()}`);
            return {
                data: response.data,
                message: 'Products retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: { products: [], total_count: 0, search_query: '', sources: [] },
                message: error.response?.data?.message || 'Failed to search products',
                success: false
            };
        }
    },

    getExternalCategories: async () => {
        try {
            const response = await api.get('/v1/marketplace/external/categories/');
            return {
                data: response.data,
                message: 'Categories retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get categories',
                success: false
            };
        }
    },

    getExternalFeaturedProducts: async () => {
        try {
            // External scraping can be slow on first warm-up; extend timeout for this call
            const response = await api.get('/v1/marketplace/external/featured/', { timeout: 30000 });
            return {
                data: response.data.featured_products || [],
                message: 'Featured products retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get featured products',
                success: false
            };
        }
    },

    getExternalUserFavorites: async () => {
        try {
            const response = await api.get('/v1/marketplace/external/favorites/');
            return {
                data: response.data.favorites || [],
                message: 'Favorites retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get favorites',
                success: false
            };
        }
    },

    toggleExternalFavorite: async (externalProductId: string, productData: any) => {
        try {
            const response = await api.post('/v1/marketplace/external/favorites/toggle/', {
                external_product_id: externalProductId,
                product_data: productData
            });
            return {
                data: response.data,
                message: response.data.message || 'Favorite toggled successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: null,
                message: error.response?.data?.message || 'Failed to toggle favorite',
                success: false
            };
        }
    },

    getSearchSuggestions: async (query: string) => {
        try {
            const response = await api.get(`/v1/marketplace/external/suggestions/?q=${encodeURIComponent(query)}`);
            return {
                data: response.data.suggestions || [],
                message: 'Suggestions retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get suggestions',
                success: false
            };
        }
    },

    getTrendingSearches: async () => {
        try {
            const response = await api.get('/v1/marketplace/external/trending/');
            return {
                data: response.data.trending_searches || [],
                message: 'Trending searches retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get trending searches',
                success: false
            };
        }
    },

    getDefaultProducts: async () => {
        try {
            // Same here: allow more time for the backend to aggregate and cache defaults
            const response = await api.get('/v1/marketplace/external/default/', { timeout: 30000 });
            return {
                data: response.data.products || [],
                message: 'Default products retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get default products',
                success: false
            };
        }
    },

    // Legacy database-based methods (for backward compatibility)
    getCategories: async () => {
        try {
            const response = await api.get('/v1/marketplace/categories/');
            return {
                data: response.data.results || response.data,
                message: 'Categories retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get categories',
                success: false
            };
        }
    },

    getProducts: async (params?: {
        search?: string;
        category?: string;
        page?: number;
        page_size?: number;
        ordering?: string;
    }) => {
        try {
            const response = await api.get('/v1/marketplace/products/', { params });
            return {
                data: response.data,
                message: 'Products retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: { results: [], count: 0, next: null, previous: null },
                message: error.response?.data?.message || 'Failed to get products',
                success: false
            };
        }
    },

    getProduct: async (id: number) => {
        try {
            const response = await api.get(`/v1/marketplace/products/${id}/`);
            return {
                data: response.data,
                message: 'Product retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: null,
                message: error.response?.data?.message || 'Failed to get product',
                success: false
            };
        }
    },

    getFeaturedProducts: async () => {
        try {
            const response = await api.get('/v1/marketplace/featured/');
            return {
                data: response.data.results || response.data,
                message: 'Featured products retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get featured products',
                success: false
            };
        }
    },

    getUserFavorites: async () => {
        try {
            const response = await api.get('/v1/marketplace/favorites/');
            return {
                data: response.data.results || response.data,
                message: 'Favorites retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get favorites',
                success: false
            };
        }
    },

    addToFavorites: async (productId: number) => {
        try {
            const response = await api.post('/v1/marketplace/favorites/', { product: productId });
            return {
                data: response.data,
                message: 'Added to favorites',
                success: true
            };
        } catch (error: any) {
            return {
                data: null,
                message: error.response?.data?.message || 'Failed to add to favorites',
                success: false
            };
        }
    },

    removeFromFavorites: async (favoriteId: number) => {
        try {
            await api.delete(`/v1/marketplace/favorites/${favoriteId}/`);
            return {
                data: null,
                message: 'Removed from favorites',
                success: true
            };
        } catch (error: any) {
            return {
                data: null,
                message: error.response?.data?.message || 'Failed to remove from favorites',
                success: false
            };
        }
    },

    liveSearch: async (query: string) => {
        try {
            const response = await api.get(`/v1/marketplace/live-search/?q=${encodeURIComponent(query)}`);
            return {
                data: response.data,
                message: 'Search completed successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: { amazon: [], jumia: [], aliexpress: [] },
                message: error.response?.data?.message || 'Search failed',
                success: false
            };
        }
    },

    getTrendingProducts: async () => {
        try {
            const response = await api.get('/v1/marketplace/trending/');
            return {
                data: response.data.results || response.data,
                message: 'Trending products retrieved successfully',
                success: true
            };
        } catch (error: any) {
            return {
                data: [],
                message: error.response?.data?.message || 'Failed to get trending products',
                success: false
            };
        }
    },
};

export default api;
