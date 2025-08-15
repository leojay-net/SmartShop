from rest_framework import serializers
from typing import Dict, Any


class ExternalProductSerializer(serializers.Serializer):
    """Serializer for products fetched from external APIs"""

    title = serializers.CharField(max_length=500)
    price = serializers.CharField(max_length=100)
    rating = serializers.CharField(max_length=10, allow_blank=True, required=False)
    number_of_ratings = serializers.CharField(
        max_length=50, allow_blank=True, required=False
    )
    url = serializers.URLField()
    image = serializers.URLField(allow_blank=True, required=False)
    source = serializers.CharField(max_length=50)

    # Additional computed fields
    id = serializers.SerializerMethodField()
    slug = serializers.SerializerMethodField()
    is_favorited = serializers.SerializerMethodField()
    discount_percentage = serializers.SerializerMethodField()

    def get_id(self, obj: Dict[str, Any]) -> str:
        """Generate a unique ID based on URL and source"""
        import hashlib

        unique_string = f"{obj.get('source', '')}-{obj.get('url', '')}"
        return hashlib.md5(unique_string.encode()).hexdigest()

    def get_slug(self, obj: Dict[str, Any]) -> str:
        """Generate a slug from title"""
        from django.utils.text import slugify

        title = obj.get("title", "")
        if title:
            return slugify(title)[:50]  # Limit length
        return ""

    def get_is_favorited(self, obj: Dict[str, Any]) -> bool:
        """Check if product is favorited by current user"""
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            from .models import UserFavorite

            product_id = self.get_id(obj)
            return UserFavorite.objects.filter(
                user=request.user, external_product_id=product_id
            ).exists()
        return False

    def get_discount_percentage(self, obj: Dict[str, Any]) -> float:
        """Calculate discount percentage if possible"""
        try:
            price = obj.get("price", "")
            # Try to extract numeric price for basic discount calculation
            import re

            price_match = re.search(r"[\d,]+\.?\d*", price.replace(",", ""))
            if price_match:
                # For now, return 0 as we don't have original price
                # This could be enhanced with more sophisticated price tracking
                return 0.0
        except:
            pass
        return 0.0


class ExternalSearchResultSerializer(serializers.Serializer):
    """Serializer for search results with metadata"""

    products = ExternalProductSerializer(many=True)
    total_count = serializers.IntegerField()
    search_query = serializers.CharField(max_length=200)
    sources = serializers.ListField(child=serializers.CharField(max_length=50))
    search_time = serializers.FloatField(required=False)


class CategorySerializer(serializers.Serializer):
    """Simplified category serializer for external API mode"""

    id = serializers.CharField()
    name = serializers.CharField()
    slug = serializers.CharField()
    description = serializers.CharField(required=False)
    image = serializers.URLField(required=False, allow_blank=True)

    def to_representation(self, instance):
        if hasattr(instance, "name"):  # Django model instance
            return {
                "id": str(instance.id),
                "name": instance.name,
                "slug": instance.slug,
                "description": instance.description,
                "image": instance.image,
            }
        return instance  # Dictionary


class UserFavoriteExternalSerializer(serializers.Serializer):
    """Serializer for external product favorites"""

    id = serializers.CharField(read_only=True)
    external_product_id = serializers.CharField(max_length=100)
    product_data = serializers.JSONField()
    created_at = serializers.DateTimeField(read_only=True)

    def create(self, validated_data):
        from .models import UserFavorite

        validated_data["user"] = self.context["request"].user
        return UserFavorite.objects.create(**validated_data)


class SearchSuggestionSerializer(serializers.Serializer):
    """Serializer for search suggestions"""

    query = serializers.CharField(max_length=200)
    category = serializers.CharField(max_length=100, required=False)
    popularity = serializers.IntegerField(default=0)
