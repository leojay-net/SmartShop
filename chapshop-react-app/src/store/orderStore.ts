import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { blockchainService, BlockchainOrder, NFTReceipt, OrderStatus } from '@/services/blockchain';

export interface OrderItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    category: string;
}

export interface Order {
    id: string;
    orderId?: number; // Blockchain order ID
    items: OrderItem[];
    totalAmount: number;
    status: 'pending' | 'processing' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
    blockchainStatus?: OrderStatus;
    createdAt: Date;
    updatedAt: Date;
    shippingDetails: {
        name: string;
        email: string;
        address: string;
        city: string;
        zipCode: string;
        country: string;
    };
    paymentMethod: 'crypto' | 'traditional';
    transactionHash?: string;
    nftReceiptTokenId?: number;
}

interface OrderStore {
    orders: Order[];
    currentOrder: Order | null;
    isProcessing: boolean;
    walletAddress: string | null;
    walletBalance: string;
    nftReceipts: NFTReceipt[];

    // Actions
    createOrder: (items: OrderItem[], shippingDetails: Order['shippingDetails']) => Promise<{ success: boolean; orderId?: string; error?: string }>;
    updateOrderStatus: (orderId: string, status: Order['status']) => void;
    getOrderById: (orderId: string) => Order | undefined;
    connectWallet: () => Promise<boolean>;
    disconnectWallet: () => void;
    loadUserOrders: () => Promise<void>;
    loadNFTReceipts: () => Promise<void>;
    syncBlockchainOrder: (orderId: string) => Promise<void>;
    setCurrentOrder: (order: Order | null) => void;
    setWalletAddress: (address: string | null) => void; // allow external wallet auth (Privy) to sync
}

export const useOrderStore = create<OrderStore>()(
    persist(
        (set, get) => ({
            orders: [],
            currentOrder: null,
            isProcessing: false,
            walletAddress: null,
            walletBalance: '0',
            nftReceipts: [],

            createOrder: async (items, shippingDetails) => {
                const state = get();
                set({ isProcessing: true });

                try {
                    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

                    const newOrder: Order = {
                        id: orderId,
                        items,
                        totalAmount,
                        status: 'pending',
                        createdAt: new Date(),
                        updatedAt: new Date(),
                        shippingDetails,
                        paymentMethod: state.walletAddress ? 'crypto' : 'traditional'
                    };

                    // If wallet is connected, create blockchain order
                    if (state.walletAddress && blockchainService.isConnected()) {
                        const productIds = items.map(item => item.id);
                        const shippingInfo = `${shippingDetails.name}, ${shippingDetails.address}, ${shippingDetails.city}, ${shippingDetails.zipCode}, ${shippingDetails.country}`;

                        const result = await blockchainService.createOrder(
                            state.walletAddress,
                            totalAmount.toString(),
                            '0x0000000000000000000000000000000000000000', // ETH address (replace with actual token)
                            productIds,
                            shippingInfo
                        );

                        if (result.success && result.orderId) {
                            newOrder.orderId = result.orderId;
                            newOrder.status = 'processing';
                        } else {
                            throw new Error(result.error || 'Failed to create blockchain order');
                        }
                    }

                    set({
                        orders: [...state.orders, newOrder],
                        currentOrder: newOrder,
                        isProcessing: false
                    });

                    return { success: true, orderId };
                } catch (error) {
                    set({ isProcessing: false });
                    console.error('Failed to create order:', error);
                    return {
                        success: false,
                        error: error instanceof Error ? error.message : 'Unknown error'
                    };
                }
            },

            updateOrderStatus: (orderId, status) => {
                const state = get();
                set({
                    orders: state.orders.map(order =>
                        order.id === orderId
                            ? { ...order, status, updatedAt: new Date() }
                            : order
                    )
                });
            },

            getOrderById: (orderId) => {
                return get().orders.find(order => order.id === orderId);
            },

            connectWallet: async () => {
                try {
                    const connected = await blockchainService.connectWallet();
                    if (connected) {
                        const address = await blockchainService.getConnectedAddress();
                        const balance = await blockchainService.getWalletBalance();

                        set({
                            walletAddress: address,
                            walletBalance: balance
                        });

                        // Load user's orders and NFT receipts
                        await get().loadUserOrders();
                        await get().loadNFTReceipts();

                        return true;
                    }
                    return false;
                } catch (error) {
                    console.error('Failed to connect wallet:', error);
                    return false;
                }
            },

            disconnectWallet: () => {
                set({
                    walletAddress: null,
                    walletBalance: '0',
                    nftReceipts: []
                });
            },

            loadUserOrders: async () => {
                // This would typically load orders from your backend API
                // For now, we'll just sync existing orders with blockchain
                const state = get();
                for (const order of state.orders) {
                    if (order.orderId) {
                        await get().syncBlockchainOrder(order.id);
                    }
                }
            },

            loadNFTReceipts: async () => {
                const state = get();
                if (!state.walletAddress) return;

                try {
                    const receipts = await blockchainService.getUserNFTReceipts(state.walletAddress);
                    set({ nftReceipts: receipts });
                } catch (error) {
                    console.error('Failed to load NFT receipts:', error);
                }
            },

            syncBlockchainOrder: async (orderId) => {
                const state = get();
                const order = state.orders.find(o => o.id === orderId);
                if (!order || !order.orderId) return;

                try {
                    const blockchainOrder = await blockchainService.getOrder(order.orderId);
                    if (blockchainOrder) {
                        const statusMap: Record<OrderStatus, Order['status']> = {
                            [OrderStatus.Pending]: 'pending',
                            [OrderStatus.Paid]: 'paid',
                            [OrderStatus.Processing]: 'processing',
                            [OrderStatus.Shipped]: 'shipped',
                            [OrderStatus.Delivered]: 'delivered',
                            [OrderStatus.Cancelled]: 'cancelled'
                        };

                        const newStatus = statusMap[blockchainOrder.status];
                        if (newStatus !== order.status) {
                            get().updateOrderStatus(orderId, newStatus);
                        }
                    }
                } catch (error) {
                    console.error('Failed to sync blockchain order:', error);
                }
            },

            setCurrentOrder: (order) => {
                set({ currentOrder: order });
            },

            setWalletAddress: (address) => {
                set({ walletAddress: address });
            }
        }),
        {
            name: 'chatshop-orders',
            partialize: (state) => ({
                orders: state.orders,
                walletAddress: state.walletAddress
            })
        }
    )
);
