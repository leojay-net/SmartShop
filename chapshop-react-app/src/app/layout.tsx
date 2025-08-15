import type { Metadata, Viewport } from "next";
import { Toaster } from 'react-hot-toast';
import CartDrawer from '@/components/cart/CartDrawer';
import AuthProvider from '@/components/providers/AuthProvider';
import PrivyProviderWrapper from '@/providers/PrivyProvider';
import FloatingChatButton from '@/components/chat/FloatingChatButton';
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartShop - AI-Powered Shopping Assistant",
  description: "Your intelligent shopping companion for effortless product discovery and personalized recommendations",
  keywords: "AI shopping, chatbot, e-commerce, product recommendations",
  authors: [{ name: "SmartShop Team" }],
  icons: {
    icon: '/Chatshop Icon/3d-render-talk-chat-bubbles-comment-app-icon 3.png',
    apple: '/Chatshop Icon/3d-render-talk-chat-bubbles-comment-app-icon 3.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <PrivyProviderWrapper>
          <AuthProvider>
            {children}
            <CartDrawer />
            <FloatingChatButton />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                },
                error: {
                  duration: 5000,
                },
              }}
            />
          </AuthProvider>
        </PrivyProviderWrapper>
      </body>
    </html>
  );
}
