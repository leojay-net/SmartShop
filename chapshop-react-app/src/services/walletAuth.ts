import { usePrivy, useWallets } from '@privy-io/react-auth';
import { authApi } from './api';

export interface WalletAuthResult {
    success: boolean;
    user?: any;
    token?: string;
    error?: string;
}

// Generate nonce message for signing
const generateAuthMessage = (address: string, nonce: string): string => {
    return `Welcome to ChatShop AI!

Please sign this message to authenticate your wallet.

Wallet Address: ${address}
Nonce: ${nonce}
Timestamp: ${new Date().toISOString()}

This request will not trigger a blockchain transaction or cost any gas fees.`;
};

export const useWalletAuth = () => {
    const { login, logout, authenticated, user, ready } = usePrivy();
    const { wallets } = useWallets();

    const connectWallet = async (): Promise<WalletAuthResult> => {
        try {
            // Set wallet auth mode to prevent auto-redirects
            localStorage.setItem('wallet_auth_mode', 'true');

            if (!authenticated) {
                await login();
            }

            if (!wallets.length) {
                return {
                    success: false,
                    error: 'No wallet connected'
                };
            }

            const wallet = wallets[0];
            const address = wallet.address;

            return {
                success: true,
                user: { address, ...user }
            };
        } catch (error) {
            console.error('Wallet connection failed:', error);
            return {
                success: false,
                error: 'Failed to connect wallet'
            };
        }
    };

    const authenticateWithSignature = async (): Promise<WalletAuthResult> => {
        try {
            if (!wallets.length) {
                return {
                    success: false,
                    error: 'Wallet not connected'
                };
            }

            const wallet = wallets[0];
            const address = wallet.address;

            // Step 1: Get nonce from backend
            const nonceResponse = await authApi.getAuthNonce(address);
            if (!nonceResponse.success) {
                return {
                    success: false,
                    error: 'Failed to get authentication nonce'
                };
            }

            const nonce = nonceResponse.data.nonce;
            const message = generateAuthMessage(address, nonce);

            // Step 2: Sign the message
            const signature = await wallet.sign(message);

            // Step 3: Verify signature with backend
            const authResponse = await authApi.verifyWalletSignature({
                address,
                message,
                signature,
                nonce
            });

            if (authResponse.success) {
                // Store auth token
                if (authResponse.data.access_token) {
                    localStorage.setItem('access_token', authResponse.data.access_token);
                    localStorage.setItem('refresh_token', authResponse.data.refresh_token);
                }

                return {
                    success: true,
                    user: authResponse.data.user,
                    token: authResponse.data.access_token
                };
            } else {
                return {
                    success: false,
                    error: authResponse.message || 'Authentication failed'
                };
            }
        } catch (error: any) {
            console.error('Wallet authentication failed:', error);
            return {
                success: false,
                error: error.message || 'Failed to authenticate wallet'
            };
        }
    };

    const disconnectWallet = async (): Promise<void> => {
        try {
            await logout();
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('wallet_auth_mode');
        } catch (error) {
            console.error('Failed to disconnect wallet:', error);
        }
    };

    const isWalletAuthenticated = (): boolean => {
        return authenticated && wallets.length > 0 && !!localStorage.getItem('access_token');
    };

    return {
        connectWallet,
        authenticateWithSignature,
        disconnectWallet,
        isWalletAuthenticated,
        isConnected: wallets.length > 0,
        address: wallets.length > 0 ? wallets[0].address : null,
        user,
        authenticated,
        ready
    };
};

// Hook for wallet-based authentication state
export const useWalletAuthState = () => {
    const { authenticated, user, ready } = usePrivy();
    const { wallets } = useWallets();

    const isAuthenticated = authenticated && wallets.length > 0 && !!localStorage.getItem('access_token');

    return {
        isAuthenticated,
        isConnected: wallets.length > 0,
        address: wallets.length > 0 ? wallets[0].address : null,
        user: isAuthenticated ? { ...user, address: wallets.length > 0 ? wallets[0].address : null } : null,
        ready
    };
};
