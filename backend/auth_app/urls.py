from django.urls import path
from .views import (
    CustomRegisterView,
    CustomLoginView,
    CustomLogoutView,
    UserProfileView,
    ChangePasswordView,
    user_info,
    verify_token,
    CustomVerifyEmailView,
    ResendVerificationEmailView,
    WalletNonceView,
    WalletVerifyView,
)
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    # Custom auth endpoints that match frontend expectations
    path("login/", CustomLoginView.as_view(), name="auth-login"),
    path("signup/", CustomRegisterView.as_view(), name="auth-signup"),
    path("logout/", CustomLogoutView.as_view(), name="auth-logout"),
    path("profile/", UserProfileView.as_view(), name="auth-profile"),
    # Wallet authentication endpoints
    path("wallet/nonce/", WalletNonceView.as_view(), name="wallet-nonce"),
    path("wallet/verify/", WalletVerifyView.as_view(), name="wallet-verify"),
    # JWT token refresh (needed by frontend at /v1/auth/token/refresh/)
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    # Additional endpoints
    path("change-password/", ChangePasswordView.as_view(), name="change-password"),
    path("user-info/", user_info, name="user-info"),
    path("verify-token/", verify_token, name="verify-token"),
    path("verify-email/", CustomVerifyEmailView.as_view(), name="verify-email"),
    path(
        "resend-verification/",
        ResendVerificationEmailView.as_view(),
        name="resend-verification",
    ),
]
