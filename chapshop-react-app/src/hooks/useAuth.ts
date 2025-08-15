import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/services/api';
import { LoginCredentials, SignupCredentials } from '@/types';
import { debugAuth } from '@/utils/auth-debug';

export const useAuth = () => {
    const [isLoading, setIsLoading] = useState(false);
    const { login, logout, user, isAuthenticated } = useAuthStore();
    const router = useRouter();

    const handleLogin = async (credentials: LoginCredentials) => {
        setIsLoading(true);
        debugAuth.log('Login attempt started', { email: credentials.email });
        debugAuth.checkAuthState();

        try {
            const response = await authApi.login(credentials);
            debugAuth.logLoginAttempt(credentials, { success: response.success, message: response.message });

            // Only proceed with login if the response is explicitly successful
            if (response && response.success === true && response.data?.user) {
                // Tokens are already stored by authApi.login
                login(response.data.user);
                toast.success('Login successful!');
                debugAuth.log('Login successful, redirecting to marketplace');

                // Wait a bit to ensure state is updated before navigation
                setTimeout(() => {
                    router.push('/marketplace');
                }, 100);
            } else {
                // Login failed - show error message and do NOT redirect
                const errorMessage = response?.message || 'Login failed. Please check your credentials.';
                toast.error(errorMessage);
                debugAuth.log('Login failed - no redirect', { error: errorMessage, response });
                console.error('[AUTH] Login failed:', response);
            }
        } catch (error: any) {
            // Network or unexpected errors
            debugAuth.log('Login error caught', error);
            console.error('[AUTH] Login error:', error);
            const errorMessage = error.response?.data?.message ||
                error.response?.data?.detail ||
                error.message ||
                'Login failed. Please try again.';
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
            debugAuth.log('Login attempt completed');
        }
    };

    const handleSignup = async (credentials: SignupCredentials) => {
        setIsLoading(true);
        try {
            const response = await authApi.signup(credentials);

            if (response.success) {
                // For email verification flow, don't auto-login
                // Instead, show success message and redirect to email verification page
                toast.success('Account created! Please check your email to verify your account.');
                router.push(`/email-verification-sent?email=${encodeURIComponent(credentials.email)}`);
            } else {
                toast.error(response.message);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Signup failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await authApi.logout();
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            logout();
            toast.success('Logged out successfully');
            router.push('/');
        } catch (error) {
            // Still logout locally even if API call fails
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            logout();
            router.push('/');
        }
    };

    return {
        user,
        isAuthenticated,
        isLoading,
        login: handleLogin,
        signup: handleSignup,
        logout: handleLogout,
    };
};
