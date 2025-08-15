'use client';

import { PrivyProvider } from '@privy-io/react-auth';

// Configure Mantle testnet
const mantleTestnet = {
    id: 5003,
    name: 'Mantle Testnet',
    network: 'mantle-testnet',
    nativeCurrency: {
        decimals: 18,
        name: 'MNT',
        symbol: 'MNT',
    },
    rpcUrls: {
        default: {
            http: ['https://rpc.sepolia.mantle.xyz'],
        },
    },
    blockExplorers: {
        default: { name: 'Explorer', url: 'https://explorer.sepolia.mantle.xyz' },
    },
    testnet: true,
};

interface PrivyProviderWrapperProps {
    children: React.ReactNode;
}

export default function PrivyProviderWrapper({ children }: PrivyProviderWrapperProps) {
    return (
        <PrivyProvider
            appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID || 'clpqwn6930008md08l6q4dqcw'}
            config={{
                // Customize Privy's appearance
                appearance: {
                    theme: 'light',
                    accentColor: '#2563eb',
                    logo: '/logo.png',
                    showWalletLoginFirst: true,
                },
                // Configure login methods - only wallet
                loginMethods: ['wallet'],
                // Configure supported chains - focus on Mantle testnet
                supportedChains: [mantleTestnet],
                // Default chain
                defaultChain: mantleTestnet,
                // Create embedded wallets for users who don't have a wallet
                embeddedWallets: {
                    createOnLogin: 'users-without-wallets',
                    requireUserPasswordOnCreate: false,
                },
                // Legal and privacy settings
                legal: {
                    termsAndConditionsUrl: 'https://your-app.com/terms',
                    privacyPolicyUrl: 'https://your-app.com/privacy',
                },
            }}
        >
            {children}
        </PrivyProvider>
    );
}
