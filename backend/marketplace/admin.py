from django.contrib import admin
from .models import Category, Product, FeaturedProduct, UserFavorite, ProductView


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "parent", "is_active", "created_at"]
    list_filter = ["is_active", "parent", "created_at"]
    search_fields = ["name", "description"]
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "category",
        "source",
        "price",
        "rating",
        "is_featured",
        "is_trending",
        "views_count",
    ]
    list_filter = [
        "source",
        "category",
        "is_featured",
        "is_trending",
        "is_available",
        "created_at",
    ]
    search_fields = ["title", "description"]
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ["views_count", "created_at", "updated_at"]


@admin.register(FeaturedProduct)
class FeaturedProductAdmin(admin.ModelAdmin):
    list_display = ["product", "position", "is_active", "created_at"]
    list_filter = ["is_active", "created_at"]
    ordering = ["position"]


@admin.register(UserFavorite)
class UserFavoriteAdmin(admin.ModelAdmin):
    list_display = ["user", "product", "created_at"]
    list_filter = ["created_at"]
    search_fields = ["user__email", "product__title"]


@admin.register(ProductView)
class ProductViewAdmin(admin.ModelAdmin):
    list_display = ["product", "user", "ip_address", "viewed_at"]
    list_filter = ["viewed_at"]
    readonly_fields = ["viewed_at"]
