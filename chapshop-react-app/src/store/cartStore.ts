import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '@/types';

export interface CartItem extends Product {
    quantity: number;
    addedAt: Date;
    inStock: boolean;
}

interface CartStore {
    items: CartItem[];
    isOpen: boolean;
    addItem: (product: Product) => void;
    removeItem: (id: string) => void;
    updateQuantity: (id: string, quantity: number) => void;
    clearCart: () => void;
    getTotalItems: () => number;
    getTotalPrice: () => number;
    getItemById: (id: string) => CartItem | undefined;
    toggleCart: () => void;
    setCartOpen: (open: boolean) => void;
}

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],
            isOpen: false,

            addItem: (product) => {
                const items = get().items;
                const existingItem = items.find(item => item.id === product.id);

                if (existingItem) {
                    set({
                        items: items.map(item =>
                            item.id === product.id
                                ? { ...item, quantity: item.quantity + 1 }
                                : item
                        )
                    });
                } else {
                    const cartItem: CartItem = {
                        ...product,
                        quantity: 1,
                        addedAt: new Date(),
                        inStock: true // Default to true, can be updated based on product availability
                    };
                    set({ items: [...items, cartItem] });
                }
            },

            removeItem: (id) => {
                set({
                    items: get().items.filter(item => item.id !== id)
                });
            },

            updateQuantity: (id, quantity) => {
                if (quantity <= 0) {
                    get().removeItem(id);
                    return;
                }

                set({
                    items: get().items.map(item =>
                        item.id === id ? { ...item, quantity } : item
                    )
                });
            },

            clearCart: () => {
                set({ items: [] });
            },

            getTotalItems: () => {
                return get().items.reduce((total, item) => total + item.quantity, 0);
            },

            getTotalPrice: () => {
                return get().items.reduce((total, item) => {
                    const price = typeof item.price === 'string' 
                        ? parseFloat((item.price as string).replace(/[^0-9.]/g, '')) || 0
                        : item.price || 0;
                    return total + (price * item.quantity);
                }, 0);
            },

            getItemById: (id) => {
                return get().items.find(item => item.id === id);
            },

            toggleCart: () => {
                set({ isOpen: !get().isOpen });
            },

            setCartOpen: (open) => {
                set({ isOpen: open });
            }
        }),
        {
            name: 'chatshop-cart',
            // Only persist the items, not the UI state
            partialize: (state) => ({ items: state.items })
        }
    )
);
