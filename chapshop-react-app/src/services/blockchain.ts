import { ethers } from 'ethers';

// Contract addresses (replace with deployed addresses)
export const CROSS_CHAIN_ECOMMERCE_ADDRESS = '0x...'; // Replace with actual address
export const RECEIPT_NFT_ADDRESS = '0x...'; // Replace with actual address

// ABIs (simplified for demonstration)
export const CROSS_CHAIN_ECOMMERCE_ABI = [
    'function createOrder(address buyer, uint256 totalAmount, address paymentToken, string[] productIds, string shippingDetails) external returns (uint256)',
    'function getOrder(uint256 orderId) external view returns (tuple(uint256 orderId, address buyer, uint256 totalAmount, address paymentToken, string[] productIds, uint64 sourceChain, bytes32 ccipMessageId, uint8 status, uint256 timestamp, string shippingDetails))',
    'function getCurrentOrderId() external view returns (uint256)',
    'event OrderCreated(uint256 indexed orderId, address indexed buyer, uint256 totalAmount, address paymentToken, string[] productIds, bytes32 ccipMessageId)',
    'event PaymentReceived(uint256 indexed orderId, bytes32 indexed ccipMessageId, address buyer, uint256 amount, address token)'
];

export const RECEIPT_NFT_ABI = [
    'function getReceipt(uint256 tokenId) external view returns (tuple(uint256 orderId, string[] productIds, uint256 totalAmount, address paymentToken, bytes32 ccipMessageId, uint256 timestamp, address buyer))',
    'function getTokenIdByOrderId(uint256 orderId) external view returns (uint256)',
    'function balanceOf(address owner) external view returns (uint256)',
    'function tokenOfOwnerByIndex(address owner, uint256 index) external view returns (uint256)',
    'function tokenURI(uint256 tokenId) external view returns (string)',
    'event ReceiptMinted(uint256 indexed tokenId, uint256 indexed orderId, address indexed buyer, bytes32 ccipMessageId)'
];

export interface BlockchainOrder {
    orderId: number;
    buyer: string;
    totalAmount: bigint;
    paymentToken: string;
    productIds: string[];
    sourceChain: number;
    ccipMessageId: string;
    status: OrderStatus;
    timestamp: number;
    shippingDetails: string;
}

export interface NFTReceipt {
    orderId: number;
    productIds: string[];
    totalAmount: bigint;
    paymentToken: string;
    ccipMessageId: string;
    timestamp: number;
    buyer: string;
    tokenId: number;
}

export enum OrderStatus {
    Pending = 0,
    Paid = 1,
    Processing = 2,
    Shipped = 3,
    Delivered = 4,
    Cancelled = 5
}

export class BlockchainService {
    private provider: ethers.BrowserProvider | null = null;
    private signer: ethers.Signer | null = null;
    private ecommerceContract: ethers.Contract | null = null;
    private receiptContract: ethers.Contract | null = null;

    async connectWallet(): Promise<boolean> {
        try {
            if (typeof window.ethereum === 'undefined') {
                throw new Error('MetaMask is not installed');
            }

            this.provider = new ethers.BrowserProvider(window.ethereum);
            await this.provider.send('eth_requestAccounts', []);
            this.signer = await this.provider.getSigner();

            this.ecommerceContract = new ethers.Contract(
                CROSS_CHAIN_ECOMMERCE_ADDRESS,
                CROSS_CHAIN_ECOMMERCE_ABI,
                this.signer
            );

            this.receiptContract = new ethers.Contract(
                RECEIPT_NFT_ADDRESS,
                RECEIPT_NFT_ABI,
                this.provider
            );

            return true;
        } catch (error) {
            console.error('Failed to connect wallet:', error);
            return false;
        }
    }

    async createOrder(
        buyer: string,
        totalAmount: string,
        paymentToken: string,
        productIds: string[],
        shippingDetails: string
    ): Promise<{ success: boolean; orderId?: number; error?: string }> {
        try {
            if (!this.ecommerceContract) {
                throw new Error('Contract not initialized');
            }

            const tx = await this.ecommerceContract.createOrder(
                buyer,
                ethers.parseEther(totalAmount),
                paymentToken,
                productIds,
                shippingDetails
            );

            const receipt = await tx.wait();
            const event = receipt.logs.find((log: any) =>
                log.topics[0] === ethers.id('OrderCreated(uint256,address,uint256,address,string[],bytes32)')
            );

            if (event) {
                const orderId = parseInt(event.topics[1], 16);
                return { success: true, orderId };
            }

            throw new Error('Order creation event not found');
        } catch (error) {
            console.error('Failed to create order:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }

    async getOrder(orderId: number): Promise<BlockchainOrder | null> {
        try {
            if (!this.ecommerceContract) {
                throw new Error('Contract not initialized');
            }

            const order = await this.ecommerceContract.getOrder(orderId);
            return {
                orderId: Number(order.orderId),
                buyer: order.buyer,
                totalAmount: order.totalAmount,
                paymentToken: order.paymentToken,
                productIds: order.productIds,
                sourceChain: Number(order.sourceChain),
                ccipMessageId: order.ccipMessageId,
                status: Number(order.status),
                timestamp: Number(order.timestamp),
                shippingDetails: order.shippingDetails
            };
        } catch (error) {
            console.error('Failed to get order:', error);
            return null;
        }
    }

    async getUserNFTReceipts(userAddress: string): Promise<NFTReceipt[]> {
        try {
            if (!this.receiptContract) {
                throw new Error('Contract not initialized');
            }

            const balance = await this.receiptContract.balanceOf(userAddress);
            const receipts: NFTReceipt[] = [];

            for (let i = 0; i < Number(balance); i++) {
                const tokenId = await this.receiptContract.tokenOfOwnerByIndex(userAddress, i);
                const receipt = await this.receiptContract.getReceipt(tokenId);

                receipts.push({
                    orderId: Number(receipt.orderId),
                    productIds: receipt.productIds,
                    totalAmount: receipt.totalAmount,
                    paymentToken: receipt.paymentToken,
                    ccipMessageId: receipt.ccipMessageId,
                    timestamp: Number(receipt.timestamp),
                    buyer: receipt.buyer,
                    tokenId: Number(tokenId)
                });
            }

            return receipts;
        } catch (error) {
            console.error('Failed to get NFT receipts:', error);
            return [];
        }
    }

    async getConnectedAddress(): Promise<string | null> {
        try {
            if (!this.signer) {
                return null;
            }
            return await this.signer.getAddress();
        } catch (error) {
            console.error('Failed to get address:', error);
            return null;
        }
    }

    async getWalletBalance(): Promise<string> {
        try {
            if (!this.provider || !this.signer) {
                return '0';
            }
            const address = await this.signer.getAddress();
            const balance = await this.provider.getBalance(address);
            return ethers.formatEther(balance);
        } catch (error) {
            console.error('Failed to get balance:', error);
            return '0';
        }
    }

    isConnected(): boolean {
        return this.signer !== null;
    }
}

export const blockchainService = new BlockchainService();
