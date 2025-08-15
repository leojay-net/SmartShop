from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _
import uuid
from datetime import datetime, timedelta
from django.utils import timezone


class CustomUser(AbstractUser):
    """
    Custom user model for ChatShop authentication
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(_("email address"), unique=True, blank=True, null=True)
    first_name = models.CharField(
        _("first name"), max_length=150, blank=True, null=True
    )
    last_name = models.CharField(_("last name"), max_length=150, blank=True, null=True)
    is_verified = models.BooleanField(_("email verified"), default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Wallet authentication fields
    wallet_address = models.CharField(
        max_length=42,
        unique=True,
        blank=True,
        null=True,
        help_text="Ethereum wallet address for wallet authentication",
    )
    is_wallet_user = models.BooleanField(default=False)

    # Make email the primary identifier, but allow wallet-only users
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    class Meta:
        db_table = "auth_user"
        verbose_name = _("User")
        verbose_name_plural = _("Users")

    def __str__(self):
        if self.wallet_address and not self.email:
            return (
                f"Wallet User: {self.wallet_address[:6]}...{self.wallet_address[-4:]}"
            )
        return self.email or f"User {self.id}"

    @property
    def full_name(self):
        if self.is_wallet_user and not self.first_name and not self.last_name:
            return f"Wallet User {self.wallet_address[:6]}...{self.wallet_address[-4:]}"
        return f"{self.first_name or ''} {self.last_name or ''}".strip()

    def save(self, *args, **kwargs):
        # Auto-generate username for wallet users
        if self.is_wallet_user and not self.username:
            self.username = (
                f"wallet_{self.wallet_address[:10]}"
                if self.wallet_address
                else f"wallet_{uuid.uuid4().hex[:10]}"
            )
        elif not self.username and self.email:
            self.username = self.email
        super().save(*args, **kwargs)


class UserProfile(models.Model):
    """
    Extended user profile for additional information
    """

    user = models.OneToOneField(
        CustomUser, on_delete=models.CASCADE, related_name="profile"
    )
    avatar = models.URLField(_("avatar URL"), blank=True, null=True)
    bio = models.TextField(_("bio"), max_length=500, blank=True)
    phone_number = models.CharField(_("phone number"), max_length=15, blank=True)
    address = models.TextField(_("address"), blank=True)
    date_of_birth = models.DateField(_("date of birth"), blank=True, null=True)

    # Preferences
    email_notifications = models.BooleanField(_("email notifications"), default=True)
    marketing_emails = models.BooleanField(_("marketing emails"), default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "user_profile"
        verbose_name = _("User Profile")
        verbose_name_plural = _("User Profiles")

    def __str__(self):
        return f"{self.user.full_name}'s Profile"


class WalletAuthNonce(models.Model):
    """
    Model to store nonces for wallet authentication
    """

    wallet_address = models.CharField(max_length=42, db_index=True)
    nonce = models.CharField(max_length=64, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    used = models.BooleanField(default=False)

    class Meta:
        db_table = "wallet_auth_nonce"
        verbose_name = "Wallet Auth Nonce"
        verbose_name_plural = "Wallet Auth Nonces"

    def save(self, *args, **kwargs):
        if not self.expires_at:
            # Nonce expires in 10 minutes
            self.expires_at = timezone.now() + timedelta(minutes=10)
        super().save(*args, **kwargs)

    def is_expired(self):
        return timezone.now() > self.expires_at

    def __str__(self):
        return f"Nonce for {self.wallet_address[:6]}...{self.wallet_address[-4:]}"


class WalletAuthAttempt(models.Model):
    """
    Model to track wallet authentication attempts for security
    """

    wallet_address = models.CharField(max_length=42, db_index=True)
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField(blank=True)
    success = models.BooleanField(default=False)
    error_message = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "wallet_auth_attempt"
        verbose_name = "Wallet Auth Attempt"
        verbose_name_plural = "Wallet Auth Attempts"
        ordering = ["-timestamp"]

    def __str__(self):
        status = "Success" if self.success else "Failed"
        return f"{status} - {self.wallet_address[:6]}...{self.wallet_address[-4:]} at {self.timestamp}"
