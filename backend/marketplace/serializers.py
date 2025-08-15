from rest_framework import serializers
from .models import Category, Product, FeaturedProduct, UserFavorite


class CategorySerializer(serializers.ModelSerializer):
    """Serializer for product categories"""

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "image", "parent", "is_active"]


class ProductListSerializer(serializers.ModelSerializer):
    """Serializer for product list views (minimal fields)"""

    category = CategorySerializer(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "title",
            "slug",
            "category",
            "price",
            "original_price",
            "discount_percentage",
            "image",
            "rating",
            "rating_count",
            "source",
            "is_sponsored",
            "is_featured",
            "is_trending",
        ]


class ProductDetailSerializer(serializers.ModelSerializer):
    """Serializer for detailed product views"""

    category = CategorySerializer(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "category",
            "external_url",
            "source",
            "price",
            "original_price",
            "discount_percentage",
            "image",
            "additional_images",
            "rating",
            "rating_count",
            "shipping_info",
            "is_available",
            "is_sponsored",
            "is_featured",
            "is_trending",
            "views_count",
            "created_at",
            "updated_at",
        ]


class FeaturedProductSerializer(serializers.ModelSerializer):
    """Serializer for featured products"""

    product = ProductListSerializer(read_only=True)

    class Meta:
        model = FeaturedProduct
        fields = ["id", "product", "position", "is_active", "created_at"]


class UserFavoriteSerializer(serializers.ModelSerializer):
    """Serializer for user favorites"""

    product = ProductListSerializer(read_only=True)

    class Meta:
        model = UserFavorite
        fields = ["id", "product", "created_at"]


class SearchResultSerializer(serializers.Serializer):
    """Serializer for search results from external APIs"""

    title = serializers.CharField()
    url = serializers.URLField()
    image = serializers.URLField()
    price = serializers.CharField()
    original_price = serializers.CharField(required=False, allow_blank=True)
    rating = serializers.DecimalField(
        max_digits=3, decimal_places=2, required=False, allow_null=True
    )
    rating_count = serializers.IntegerField(required=False, allow_null=True)
    source = serializers.CharField()
    shipping_info = serializers.CharField(required=False, allow_blank=True)
    is_sponsored = serializers.BooleanField(required=False, default=False)
