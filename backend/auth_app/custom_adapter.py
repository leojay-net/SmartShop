from django.conf import settings
from allauth.account.adapter import DefaultAccountAdapter


class CustomAccountAdapter(DefaultAccountAdapter):
    """
    Custom account adapter for ChatShop email verification
    """

    def get_email_confirmation_url(self, request, emailconfirmation):
        """
        Custom email confirmation URL for ChatShop frontend
        """
        url = self.get_email_confirmation_activate_url(emailconfirmation)
        return "https://" + url

    def get_email_confirmation_activate_url(self, emailconfirmation):
        """
        Generate the activation URL that points to the React frontend
        """
        user = emailconfirmation.email_address.user
        path = f"verify-email/{emailconfirmation.key}/"
        return f"{settings.CUSTOM_ACTIVATION_URL}?key={emailconfirmation.key}&email={user.email}"

    def send_mail(self, template_prefix, email, context):
        """
        Override to customize email sending behavior
        """
        # Add custom context for ChatShop
        context.update(
            {
                "site_name": "ChatShop AI",
                "domain": getattr(settings, "FRONTEND_DOMAIN", "localhost:3000"),
            }
        )
        return super().send_mail(template_prefix, email, context)
