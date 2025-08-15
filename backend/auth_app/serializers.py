from rest_framework import serializers
from dj_rest_auth.registration.serializers import (
    RegisterSerializer,
    VerifyEmailSerializer,
)
from dj_rest_auth.serializers import (
    LoginSerializer,
    PasswordResetSerializer,
    PasswordResetConfirmSerializer,
    UserDetailsSerializer,
)
from django.contrib.auth import authenticate
from .models import CustomUser, UserProfile
from allauth.account.models import EmailAddress, EmailConfirmation
from allauth.account.adapter import get_adapter
from django.utils.translation import gettext_lazy as _
from django.db import transaction, IntegrityError
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from django.contrib.sites.shortcuts import get_current_site
from django.contrib.auth.tokens import default_token_generator
from django.conf import settings
from drf_spectacular.utils import extend_schema_field


class CustomRegisterSerializer(RegisterSerializer):
    """
    Professional registration serializer following Scrum-lms pattern
    """

    username = None
    first_name = serializers.CharField(max_length=150, required=True)
    last_name = serializers.CharField(max_length=150, required=True)
    email = serializers.EmailField(required=True)

    def validate_email(self, email):
        email = get_adapter().clean_email(email)
        if email and EmailAddress.objects.filter(email=email).exists():
            raise serializers.ValidationError(
                _("A user is already registered with this e-mail address."),
            )
        return email

    def validate(self, data):
        data = super().validate(data)

        required_fields = ["first_name", "last_name"]
        missing_fields = [field for field in required_fields if not data.get(field)]

        if missing_fields:
            raise serializers.ValidationError(
                {field: f"{field} field is required." for field in missing_fields}
            )

        return data

    def get_cleaned_data(self):
        data = super().get_cleaned_data()
        data.update(
            {
                "first_name": self.validated_data.get("first_name"),
                "last_name": self.validated_data.get("last_name"),
            }
        )
        return data

    @transaction.atomic
    def save(self, request):
        user = super().save(request)
        user.first_name = self.cleaned_data.get("first_name")
        user.last_name = self.cleaned_data.get("last_name")
        user.save()

        # Create user profile
        UserProfile.objects.create(user=user)

        return user


class CustomVerifyEmailSerializer(VerifyEmailSerializer):
    """
    Professional email verification serializer
    """

    access_token = serializers.CharField(read_only=True)
    refresh_token = serializers.CharField(read_only=True)


class CustomLoginSerializer(LoginSerializer):
    """
    Custom login serializer that uses email instead of username with professional verification checks
    """

    username = None
    email = serializers.EmailField(required=True)

    def authenticate(self, **kwargs):
        return authenticate(self.context["request"], **kwargs)

    def validate(self, attrs):
        email = attrs.get("email")
        password = attrs.get("password")

        if email and password:
            email = email.lower()

            # Check if user exists
            if CustomUser.objects.filter(email=email).exists():
                user = authenticate(
                    request=self.context.get("request"), email=email, password=password
                )

                if not user:
                    msg = _("Unable to log in with provided credentials.")
                    raise serializers.ValidationError(msg, code="authorization")

                # Check email verification
                email_address = EmailAddress.objects.filter(
                    user=user, email=email, verified=True
                ).first()

                if not email_address:
                    msg = _(
                        "Email is not verified. Please verify your email before logging in."
                    )
                    raise serializers.ValidationError(msg, code="email_not_verified")
            else:
                msg = _("No account found with this email address.")
                raise serializers.ValidationError(msg, code="authorization")
        else:
            msg = _('Must include "email" and "password".')
            raise serializers.ValidationError(msg, code="authorization")

        attrs["user"] = user
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    """
    Serializer for user profile
    """

    class Meta:
        model = UserProfile
        fields = [
            "avatar",
            "bio",
            "phone_number",
            "address",
            "date_of_birth",
            "email_notifications",
            "marketing_emails",
        ]


class CustomUserDetailsSerializer(UserDetailsSerializer):
    """
    Custom user details serializer
    """

    profile = UserProfileSerializer(read_only=True)

    @extend_schema_field(serializers.CharField)
    def get_full_name(self, obj):
        return obj.get_full_name()

    full_name = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "is_verified",
            "date_joined",
            "profile",
        ]
        read_only_fields = ["id", "email", "is_verified", "date_joined"]


class UpdateUserSerializer(serializers.ModelSerializer):
    """
    Serializer for updating user information
    """

    profile = UserProfileSerializer(required=False)

    class Meta:
        model = CustomUser
        fields = ["first_name", "last_name", "profile"]

    def update(self, instance, validated_data):
        profile_data = validated_data.pop("profile", None)

        # Update user fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # Update profile fields
        if profile_data:
            profile, created = UserProfile.objects.get_or_create(user=instance)
            for attr, value in profile_data.items():
                setattr(profile, attr, value)
            profile.save()

        return instance


class ChangePasswordSerializer(serializers.Serializer):
    """
    Serializer for changing password
    """

    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=8)
    new_password_confirm = serializers.CharField(required=True)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["new_password_confirm"]:
            raise serializers.ValidationError(
                _("The two password fields didn't match.")
            )
        return attrs

    def validate_old_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError(
                _("Your old password was entered incorrectly.")
            )
        return value


class UserInfoSerializer(serializers.Serializer):
    """
    Serializer for user info response
    """

    user = CustomUserDetailsSerializer(read_only=True)


class TokenVerificationSerializer(serializers.Serializer):
    """
    Serializer for token verification response
    """

    valid = serializers.BooleanField(read_only=True)
    user = CustomUserDetailsSerializer(read_only=True)


class MessageResponseSerializer(serializers.Serializer):
    """
    Serializer for simple message responses
    """

    message = serializers.CharField(read_only=True)


class ResendVerificationEmailSerializer(serializers.Serializer):
    """
    Serializer for resending verification email
    """

    email = serializers.EmailField(required=True)

    def validate_email(self, value):
        from allauth.account.models import EmailAddress

        try:
            email_address = EmailAddress.objects.get(email=value.lower())
            if email_address.verified:
                raise serializers.ValidationError(_("Email address already verified."))
            return value.lower()
        except EmailAddress.DoesNotExist:
            raise serializers.ValidationError(
                _("No account found with this email address.")
            )


class CustomPasswordResetSerializer(PasswordResetSerializer):
    """
    Professional password reset serializer following Scrum-lms pattern
    """

    def save(self):
        email = self.data.get("email")

        try:
            user = CustomUser.objects.get(email=email)
            with transaction.atomic():
                uid = urlsafe_base64_encode(force_bytes(user.pk))
                token = default_token_generator.make_token(user)

                reset_url = (
                    f"{settings.CUSTOM_RESET_PASSWORD_URL}?uid={uid}&token={token}"
                )

                current_site = get_current_site(self.context["request"])

                html_message = render_to_string(
                    "account/email/password_reset_email.html",
                    {
                        "user": user,
                        "reset_url": reset_url,
                        "uid": uid,
                        "token": token,
                        "site_name": "ChatShop",
                        "domain": current_site.domain,
                    },
                )

                plain_message = strip_tags(html_message)

                send_mail(
                    "Password Reset Request - ChatShop",
                    plain_message,
                    settings.DEFAULT_FROM_EMAIL,
                    [email],
                    html_message=html_message,
                )

        except CustomUser.DoesNotExist:
            raise serializers.ValidationError(f"User with {email} does not exist")


class CustomPasswordResetConfirmSerializer(PasswordResetConfirmSerializer):
    """
    Professional password reset confirmation serializer following Scrum-lms pattern
    """

    def validate(self, attrs):
        from django.contrib.auth.forms import SetPasswordForm

        try:
            uid = force_str(urlsafe_base64_decode(attrs["uid"]))
            self.user = CustomUser.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, CustomUser.DoesNotExist):
            raise serializers.ValidationError(
                {"uid": ["Invalid user id or user not found."]}
            )

        if not default_token_generator.check_token(self.user, attrs["token"]):
            raise serializers.ValidationError({"token": ["Invalid or expired token."]})

        self.set_password_form = SetPasswordForm(
            user=self.user,
            data={
                "new_password1": attrs["new_password1"],
                "new_password2": attrs["new_password2"],
            },
        )

        if not self.set_password_form.is_valid():
            raise serializers.ValidationError(self.set_password_form.errors)

        return attrs

    def save(self):
        return self.set_password_form.save()


# Wallet Authentication Serializers
class WalletNonceSerializer(serializers.Serializer):
    """
    Serializer for requesting a wallet authentication nonce
    """

    address = serializers.CharField(
        max_length=42, min_length=42, help_text="Ethereum wallet address"
    )

    def validate_address(self, value):
        """
        Validate that the address is a valid Ethereum address format
        """
        if not value.startswith("0x"):
            raise serializers.ValidationError("Address must start with 0x")

        if len(value) != 42:
            raise serializers.ValidationError("Address must be 42 characters long")

        try:
            # Check if it's a valid hex string
            int(value[2:], 16)
        except ValueError:
            raise serializers.ValidationError("Address must be a valid hex string")

        return value.lower()


class WalletVerifySerializer(serializers.Serializer):
    """
    Serializer for verifying wallet signature
    """

    address = serializers.CharField(
        max_length=42, min_length=42, help_text="Ethereum wallet address"
    )
    message = serializers.CharField(help_text="The message that was signed")
    signature = serializers.CharField(help_text="The signature from the wallet")
    nonce = serializers.CharField(
        max_length=64, help_text="The nonce that was used in the message"
    )

    def validate_address(self, value):
        """
        Validate that the address is a valid Ethereum address format
        """
        if not value.startswith("0x"):
            raise serializers.ValidationError("Address must start with 0x")

        if len(value) != 42:
            raise serializers.ValidationError("Address must be 42 characters long")

        try:
            # Check if it's a valid hex string
            int(value[2:], 16)
        except ValueError:
            raise serializers.ValidationError("Address must be a valid hex string")

        return value.lower()

    def validate_signature(self, value):
        """
        Validate signature format
        """
        if not value.startswith("0x"):
            raise serializers.ValidationError("Signature must start with 0x")

        if len(value) != 132:  # 0x + 130 hex characters
            raise serializers.ValidationError("Invalid signature length")

        try:
            # Check if it's a valid hex string
            int(value[2:], 16)
        except ValueError:
            raise serializers.ValidationError("Signature must be a valid hex string")

        return value
