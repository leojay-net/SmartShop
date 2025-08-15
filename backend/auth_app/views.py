from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.generics import UpdateAPIView, RetrieveUpdateAPIView, GenericAPIView
from rest_framework.views import APIView
from dj_rest_auth.views import LoginView, LogoutView
from dj_rest_auth.registration.views import (
    RegisterView,
    VerifyEmailView as BaseVerifyEmailView,
    ResendEmailVerificationView,
)
from django.contrib.auth import update_session_auth_hash
from django.utils.translation import gettext_lazy as _
from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework_simplejwt.tokens import RefreshToken
from django.db import transaction
from .models import CustomUser, UserProfile
from .serializers import (
    CustomRegisterSerializer,
    CustomLoginSerializer,
    CustomUserDetailsSerializer,
    UpdateUserSerializer,
    ChangePasswordSerializer,
    UserProfileSerializer,
    UserInfoSerializer,
    TokenVerificationSerializer,
    MessageResponseSerializer,
    CustomVerifyEmailSerializer,
    ResendVerificationEmailSerializer,
)
from allauth.account.models import EmailConfirmation, EmailAddress
from allauth.account.utils import send_email_confirmation


class CustomRegisterView(RegisterView):
    """
    Custom registration view for ChatShop
    """

    serializer_class = CustomRegisterSerializer

    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)
        if response.status_code == 201:
            response.data = {
                "message": _(
                    "Registration successful. Please check your email to verify your account."
                ),
                "user": response.data.get("user"),
                "access_token": response.data.get("access_token"),
                "refresh_token": response.data.get("refresh_token"),
            }
        return response


class CustomLoginView(LoginView):
    """
    Custom login view for ChatShop with professional JWT token handling
    """

    serializer_class = CustomLoginSerializer

    def get_response(self):
        original_response = super().get_response()

        if isinstance(original_response.data, dict):
            # Generate JWT tokens
            refresh = RefreshToken.for_user(self.user)
            original_response.data["refresh"] = str(refresh)
            original_response.data["access"] = str(refresh.access_token)

            # Add user details
            original_response.data["user"] = CustomUserDetailsSerializer(
                self.user, context={"request": self.request}
            ).data

            # Add success message
            original_response.data["message"] = _("Login successful")

        return original_response


class CustomLogoutView(LogoutView):
    """
    Custom logout view for ChatShop
    """

    serializer_class = MessageResponseSerializer

    def logout(self, request):
        response = super().logout(request)
        return Response({"message": _("Logout successful")}, status=status.HTTP_200_OK)


class UserProfileView(RetrieveUpdateAPIView):
    """
    View for retrieving and updating user profile
    """

    serializer_class = CustomUserDetailsSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        serializer = UpdateUserSerializer(
            self.get_object(), data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": _("Profile updated successfully"),
                    "user": CustomUserDetailsSerializer(
                        self.get_object(), context={"request": request}
                    ).data,
                },
                status=status.HTTP_200_OK,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(GenericAPIView):
    """
    View for changing user password
    """

    serializer_class = ChangePasswordSerializer
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses={200: MessageResponseSerializer})
    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data, context={"request": request}
        )
        if serializer.is_valid():
            user = request.user
            user.set_password(serializer.validated_data["new_password"])
            user.save()
            update_session_auth_hash(request, user)

            return Response(
                {"message": _("Password changed successfully")},
                status=status.HTTP_200_OK,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@extend_schema(responses={200: UserInfoSerializer})
@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def user_info(request):
    """
    Get current user information
    """
    serializer = CustomUserDetailsSerializer(request.user, context={"request": request})
    return Response({"user": serializer.data}, status=status.HTTP_200_OK)


@extend_schema(request=None, responses={200: TokenVerificationSerializer})
@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def verify_token(request):
    """
    Verify if the current token is valid
    """
    return Response(
        {
            "valid": True,
            "user": CustomUserDetailsSerializer(
                request.user, context={"request": request}
            ).data,
        },
        status=status.HTTP_200_OK,
    )


class CustomVerifyEmailView(BaseVerifyEmailView):
    """
    Custom email verification view for ChatShop with JWT token response
    """

    serializer_class = CustomVerifyEmailSerializer

    @extend_schema(
        request=CustomVerifyEmailSerializer,
        responses={200: MessageResponseSerializer, 400: "Bad Request"},
    )
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        self.kwargs["key"] = serializer.validated_data["key"]
        try:
            confirmation = self.get_object()
            confirmation.confirm(self.request)

            # Get the user from the confirmation
            user = confirmation.email_address.user

            # Generate tokens
            refresh = RefreshToken.for_user(user)

            return Response(
                {
                    "message": _(
                        "Email successfully verified. You can now access all features."
                    ),
                    "access_token": str(refresh.access_token),
                    "refresh_token": str(refresh),
                    "user": CustomUserDetailsSerializer(
                        user, context={"request": request}
                    ).data,
                },
                status=status.HTTP_200_OK,
            )

        except Exception as e:
            return Response(
                {"message": _(f"Invalid verification key {e}.")},
                status=status.HTTP_400_BAD_REQUEST,
            )


class ResendVerificationEmailView(GenericAPIView):
    """
    View to resend verification email with proper validation
    """

    serializer_class = ResendVerificationEmailSerializer
    permission_classes = [permissions.AllowAny]

    @extend_schema(
        request=ResendVerificationEmailSerializer,
        responses={200: MessageResponseSerializer, 400: "Bad Request"},
    )
    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data["email"]

            try:
                email_address = EmailAddress.objects.get(email=email)

                # Send verification email
                send_email_confirmation(request, email_address.user)

                return Response(
                    {"message": _("Verification email sent successfully.")},
                    status=status.HTTP_200_OK,
                )

            except EmailAddress.DoesNotExist:
                return Response(
                    {"message": _("No account found with this email address.")},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# Wallet Authentication Views
import secrets
import hashlib
from eth_account.messages import encode_defunct
from eth_account import Account
from .models import WalletAuthNonce, WalletAuthAttempt
from .serializers import WalletNonceSerializer, WalletVerifySerializer


class WalletNonceView(APIView):
    """
    Generate a nonce for wallet authentication
    """

    permission_classes = [permissions.AllowAny]

    @extend_schema(
        request=WalletNonceSerializer,
        responses={200: WalletNonceSerializer},
        description="Generate a nonce for wallet authentication",
    )
    def post(self, request):
        serializer = WalletNonceSerializer(data=request.data)
        if serializer.is_valid():
            wallet_address = serializer.validated_data["address"].lower()

            # Generate a secure nonce
            nonce = secrets.token_hex(32)

            # Clean up old nonces for this address
            WalletAuthNonce.objects.filter(wallet_address=wallet_address).delete()

            # Create new nonce
            WalletAuthNonce.objects.create(wallet_address=wallet_address, nonce=nonce)

            return Response(
                {"nonce": nonce, "address": wallet_address}, status=status.HTTP_200_OK
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class WalletVerifyView(APIView):
    """
    Verify wallet signature and authenticate user
    """

    permission_classes = [permissions.AllowAny]

    @extend_schema(
        request=WalletVerifySerializer,
        responses={200: dict},
        description="Verify wallet signature and authenticate user",
    )
    def post(self, request):
        serializer = WalletVerifySerializer(data=request.data)
        if serializer.is_valid():
            wallet_address = serializer.validated_data["address"].lower()
            message = serializer.validated_data["message"]
            signature = serializer.validated_data["signature"]
            nonce = serializer.validated_data["nonce"]

            # Get client IP and user agent for logging
            ip_address = self.get_client_ip(request)
            user_agent = request.META.get("HTTP_USER_AGENT", "")

            try:
                # Verify nonce exists and is valid
                nonce_obj = WalletAuthNonce.objects.get(
                    wallet_address=wallet_address, nonce=nonce, used=False
                )

                if nonce_obj.is_expired():
                    WalletAuthAttempt.objects.create(
                        wallet_address=wallet_address,
                        ip_address=ip_address,
                        user_agent=user_agent,
                        success=False,
                        error_message="Nonce expired",
                    )
                    return Response(
                        {"message": "Nonce has expired. Please request a new one."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                # Verify signature
                if self.verify_signature(message, signature, wallet_address):
                    # Mark nonce as used
                    nonce_obj.used = True
                    nonce_obj.save()

                    # Get or create user
                    user, created = CustomUser.objects.get_or_create(
                        wallet_address=wallet_address,
                        defaults={
                            "is_wallet_user": True,
                            "is_verified": True,  # Wallet users are auto-verified
                            "first_name": f"Wallet",
                            "last_name": f"User",
                        },
                    )

                    # Generate JWT tokens
                    refresh = RefreshToken.for_user(user)
                    access = refresh.access_token

                    # Log successful attempt
                    WalletAuthAttempt.objects.create(
                        wallet_address=wallet_address,
                        ip_address=ip_address,
                        user_agent=user_agent,
                        success=True,
                    )

                    return Response(
                        {
                            "user": CustomUserDetailsSerializer(user).data,
                            "access": str(access),
                            "refresh": str(refresh),
                            "message": "Wallet authentication successful",
                        },
                        status=status.HTTP_200_OK,
                    )
                else:
                    # Log failed attempt
                    WalletAuthAttempt.objects.create(
                        wallet_address=wallet_address,
                        ip_address=ip_address,
                        user_agent=user_agent,
                        success=False,
                        error_message="Invalid signature",
                    )
                    return Response(
                        {"message": "Invalid signature"},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

            except WalletAuthNonce.DoesNotExist:
                WalletAuthAttempt.objects.create(
                    wallet_address=wallet_address,
                    ip_address=ip_address,
                    user_agent=user_agent,
                    success=False,
                    error_message="Invalid or expired nonce",
                )
                return Response(
                    {"message": "Invalid or expired nonce"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def verify_signature(self, message, signature, expected_address):
        """
        Verify that the signature matches the message and address
        """
        try:
            # Create the message hash that was signed
            message_hash = encode_defunct(text=message)

            # Recover the address from the signature
            recovered_address = Account.recover_message(
                message_hash, signature=signature
            )

            # Compare addresses (case-insensitive)
            return recovered_address.lower() == expected_address.lower()
        except Exception as e:
            print(f"Signature verification error: {e}")
            return False

    def get_client_ip(self, request):
        """
        Get the client's IP address from the request
        """
        x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
        if x_forwarded_for:
            ip = x_forwarded_for.split(",")[0]
        else:
            ip = request.META.get("REMOTE_ADDR")
        return ip
