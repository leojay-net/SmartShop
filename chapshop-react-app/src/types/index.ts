// Types and interfaces for the ChatShop application

export interface User {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    full_name?: string;
    is_verified?: boolean;
    date_joined?: string;
    profile?: {
        avatar?: string;
        bio?: string;
        phone_number?: string;
        address?: string;
        date_of_birth?: string;
        email_notifications?: boolean;
        marketing_emails?: boolean;
    };
}

export interface ChatMessage {
    id: string;
    content: string;
    isUser: boolean;
    timestamp: Date;
    sessionId?: string;
    products?: Product[];
    messageType?: 'text' | 'product-recommendations' | 'product-search';
}

export interface ChatSession {
    id: string;
    title: string;
    messages: ChatMessage[];
    createdAt: Date;
    updatedAt: Date;
}

export interface Product {
    id: string;
    name: string;
    description: string;
    price: number | string;
    image: string;
    category: string;
    rating?: number;
    inStock: boolean;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export interface ChatState {
    currentSession: ChatSession | null;
    sessions: ChatSession[];
    isLoading: boolean;
    messages: ChatMessage[];
}

export interface ApiResponse<T> {
    data: T;
    message: string;
    success: boolean;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface SignupCredentials {
    email: string;
    password: string;
    confirmPassword: string;
    firstName: string;
    lastName: string;
}

// Marketplace Types
export interface Category {
    id: number;
    name: string;
    description: string;
    slug: string;
    created_at: string;
    updated_at: string;
}

export interface MarketplaceProduct {
    id: number;
    name: string;
    description: string;
    price: string;
    category: Category;
    stock_quantity: number;
    is_available: boolean;
    image_url?: string;
    slug?: string;
    created_at: string;
    updated_at: string;
    view_count: number;
    is_featured: boolean;
}

export interface FeaturedProduct {
    id: number;
    product: MarketplaceProduct;
    is_active: boolean;
    created_at: string;
}

export interface UserFavorite {
    id: number;
    product: MarketplaceProduct;
    created_at: string;
}

export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}

export interface LiveSearchResult {
    amazon: ExternalProduct[];
    jumia: ExternalProduct[];
    aliexpress: ExternalProduct[];
}

export interface ExternalProduct {
    title: string;
    price: string;
    image: string;
    url: string;
    rating?: string;
    source: 'amazon' | 'jumia' | 'aliexpress';
}

export interface CartItem {
    id: string;
    product: MarketplaceProduct;
    quantity: number;
    total: number;
}

export interface CartState {
    items: CartItem[];
    total: number;
    itemCount: number;
    isOpen: boolean;
}
