// utility to debug and manage authentication state
let authCheckInProgress = false;
let authCheckPromise: Promise<any> | null = null;

export const debugAuth = {
    log: (message: string, data?: any) => {
        if (process.env.NODE_ENV === 'development') {
            console.log(`[AUTH DEBUG] ${message}`, data);
        }
    },

    // Prevent multiple concurrent auth checks
    preventConcurrentAuthCheck: async (authCheckFn: () => Promise<any>) => {
        if (authCheckInProgress && authCheckPromise) {
            debugAuth.log('Auth check already in progress, waiting...');
            return authCheckPromise;
        }

        authCheckInProgress = true;
        authCheckPromise = authCheckFn();

        try {
            const result = await authCheckPromise;
            return result;
        } finally {
            authCheckInProgress = false;
            authCheckPromise = null;
        }
    },

    // Log login attempt details
    logLoginAttempt: (credentials: { email: string }, result: { success: boolean; message?: string }) => {
        debugAuth.log(`Login attempt for ${credentials.email}: ${result.success ? 'SUCCESS' : 'FAILED'}`, {
            email: credentials.email,
            success: result.success,
            message: result.message,
            timestamp: new Date().toISOString()
        });
    },

    // Check current auth state
    checkAuthState: () => {
        const accessToken = localStorage.getItem('access_token');
        const refreshToken = localStorage.getItem('refresh_token');

        debugAuth.log('Current auth state:', {
            hasAccessToken: !!accessToken,
            hasRefreshToken: !!refreshToken,
            accessTokenLength: accessToken?.length || 0,
            refreshTokenLength: refreshToken?.length || 0
        });

        return {
            hasAccessToken: !!accessToken,
            hasRefreshToken: !!refreshToken
        };
    }
};
