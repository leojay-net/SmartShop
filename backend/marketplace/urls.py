from django.urls import path
from .views import (
    CategoryListView,
    ProductListView,
    ProductDetailView,
    FeaturedProductsView,
    UserFavoritesView,
    live_search,
    trending_products,
    category_products,
    remove_favorite,
)
from .external_views import (
    ExternalCategoryListView,
    external_product_search,
    external_product_detail,
    external_favorite_toggle,
    external_user_favorites,
    search_suggestions,
    trending_searches,
    external_featured_products,
    external_default_products,
)

urlpatterns = [
    # External API-based endpoints (NEW - Primary)
    path(
        "external/categories/",
        ExternalCategoryListView.as_view(),
        name="external-category-list",
    ),
    path("external/search/", external_product_search, name="external-product-search"),
    path(
        "external/products/<str:product_id>/",
        external_product_detail,
        name="external-product-detail",
    ),
    path(
        "external/featured/",
        external_featured_products,
        name="external-featured-products",
    ),
    path(
        "external/default/",
        external_default_products,
        name="external-default-products",
    ),
    path(
        "external/favorites/", external_user_favorites, name="external-user-favorites"
    ),
    path(
        "external/favorites/toggle/",
        external_favorite_toggle,
        name="external-favorite-toggle",
    ),
    path("external/suggestions/", search_suggestions, name="search-suggestions"),
    path("external/trending/", trending_searches, name="trending-searches"),
    # Legacy database-based endpoints (for backward compatibility)
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("products/", ProductListView.as_view(), name="product-list"),
    path("products/<slug:slug>/", ProductDetailView.as_view(), name="product-detail"),
    path("featured/", FeaturedProductsView.as_view(), name="featured-products"),
    path("trending/", trending_products, name="trending-products"),
    path("search/", live_search, name="live-search"),
    path(
        "categories/<slug:category_slug>/products/",
        category_products,
        name="category-products",
    ),
    path("favorites/", UserFavoritesView.as_view(), name="user-favorites"),
    path("favorites/<uuid:product_id>/", remove_favorite, name="remove-favorite"),
]
