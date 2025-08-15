from django.db import models
import uuid
from django.contrib.auth import get_user_model

User = get_user_model()


class Category(models.Model):
    """Product categories for organizing the marketplace"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    image = models.URLField(blank=True, null=True)
    parent = models.ForeignKey("self", on_delete=models.CASCADE, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Product(models.Model):
    """Marketplace products - sourced from various platforms"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    title = models.CharField(max_length=500)
    slug = models.SlugField(max_length=500, unique=True)
    description = models.TextField(blank=True)
    category = models.ForeignKey(
        Category, on_delete=models.CASCADE, related_name="products"
    )

    # Product details from external sources
    external_url = models.URLField()  # Original product URL
    external_id = models.CharField(max_length=200, blank=True)
    source = models.CharField(max_length=50)  # Amazon, Jumia, AliExpress

    # Pricing
    price = models.CharField(
        max_length=100
    )  # Store as string due to currency variations
    original_price = models.CharField(max_length=100, blank=True)
    discount_percentage = models.DecimalField(
        max_digits=5, decimal_places=2, blank=True, null=True
    )

    # Media
    image = models.URLField()
    additional_images = models.JSONField(default=list, blank=True)

    # Ratings and reviews
    rating = models.DecimalField(max_digits=3, decimal_places=2, blank=True, null=True)
    rating_count = models.IntegerField(default=0)

    # Shipping and availability
    shipping_info = models.CharField(max_length=200, blank=True)
    is_available = models.BooleanField(default=True)
    is_sponsored = models.BooleanField(default=False)

    # Metadata
    is_featured = models.BooleanField(default=False)
    is_trending = models.BooleanField(default=False)
    views_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["category", "source"]),
            models.Index(fields=["is_featured", "is_trending"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self):
        return self.title


class FeaturedProduct(models.Model):
    """Curated featured products for the homepage"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    position = models.PositiveIntegerField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["position"]
        unique_together = ["product", "position"]


class UserFavorite(models.Model):
    """User's favorite/wishlist products"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="favorites")
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, blank=True, null=True
    )

    # For external products (not stored in our database)
    external_product_id = models.CharField(max_length=100, blank=True, null=True)
    product_data = models.JSONField(
        blank=True, null=True
    )  # Store external product data

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [
            ["user", "product"],  # For internal products
            ["user", "external_product_id"],  # For external products
        ]

    def __str__(self):
        if self.product:
            return f"{self.user.email} - {self.product.title}"
        elif self.external_product_id and self.product_data:
            return f"{self.user.email} - {self.product_data.get('title', 'External Product')}"
        return f"{self.user.email} - Favorite"


class ProductView(models.Model):
    """Track product views for analytics"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, blank=True, null=True
    )
    external_product_id = models.CharField(max_length=100, blank=True, null=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, blank=True, null=True)
    ip_address = models.GenericIPAddressField()
    viewed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=["product", "user"]),
            models.Index(fields=["external_product_id", "user"]),
            models.Index(fields=["viewed_at"]),
        ]


class SearchHistory(models.Model):
    """Track search queries for analytics and suggestions"""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    user = models.ForeignKey(User, on_delete=models.CASCADE, blank=True, null=True)
    query = models.CharField(max_length=200)
    category = models.ForeignKey(
        Category, on_delete=models.SET_NULL, blank=True, null=True
    )
    results_count = models.PositiveIntegerField(default=0)
    ip_address = models.GenericIPAddressField()
    searched_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-searched_at"]
        indexes = [
            models.Index(fields=["query"]),
            models.Index(fields=["user", "searched_at"]),
            models.Index(fields=["searched_at"]),
        ]

    def __str__(self):
        return f"{self.query} - {self.searched_at}"
