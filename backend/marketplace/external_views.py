import time
import hashlib
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.db.models import Q, Count
from django.utils.text import slugify
from django.core.cache import cache
from chat.utils.products import MultiPlatformSearcher
from .models import Category, UserFavorite, ProductView, SearchHistory
from .external_serializers import (
    ExternalProductSerializer,
    ExternalSearchResultSerializer,
    CategorySerializer,
    UserFavoriteExternalSerializer,
    SearchSuggestionSerializer,
)


class ExternalCategoryListView(generics.ListAPIView):
    """List all active categories for external marketplace"""

    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]


@api_view(["GET"])
@permission_classes([AllowAny])
def external_product_search(request):
    """Search products from external APIs (Amazon, AliExpress, Jumia)"""

    query = request.GET.get("search", "").strip()
    category = request.GET.get("category", "").strip()
    source = request.GET.get("source", "").strip()
    page = int(request.GET.get("page", 1))
    ordering = request.GET.get("ordering", "rating")

    if not query:
        return Response(
            {"error": "Search query is required"}, status=status.HTTP_400_BAD_REQUEST
        )

    # Create cache key
    cache_key = f"marketplace_search_{hashlib.md5(f'{query}_{category}_{source}_{page}_{ordering}'.encode()).hexdigest()}"

    # Try to get from cache first (cache for 5 minutes)
    cached_result = cache.get(cache_key)
    if cached_result:
        return Response(cached_result)

    try:
        start_time = time.time()

        # Initialize searcher
        searcher = MultiPlatformSearcher()

        # Determine sort criteria based on ordering parameter
        sort_criteria = []
        if ordering == "price_asc":
            sort_criteria = [("price", False)]
        elif ordering == "price_desc":
            sort_criteria = [("price", True)]
        elif ordering == "rating":
            sort_criteria = [("rating", True)]
        elif ordering == "rating_asc":
            sort_criteria = [("rating", False)]
        else:
            sort_criteria = [("rating", True), ("price", False)]

        # Search products
        products = searcher.search_and_sort_products(
            query=query,
            num_pages=min(page, 2),  # Limit to 2 pages for performance
            sort_criteria=sort_criteria,
        )

        # Filter by source if specified
        if source:
            products = [
                p for p in products if p.get("source", "").lower() == source.lower()
            ]

        # Pagination (simulate pagination for external results)
        items_per_page = 20
        start_idx = (page - 1) * items_per_page
        end_idx = start_idx + items_per_page
        paginated_products = products[start_idx:end_idx]

        search_time = time.time() - start_time

        # Serialize results
        serializer = ExternalProductSerializer(
            paginated_products, many=True, context={"request": request}
        )

        result_data = {
            "products": serializer.data,
            "total_count": len(products),
            "search_query": query,
            "sources": list(set([p.get("source", "") for p in products])),
            "search_time": round(search_time, 2),
            "page": page,
            "has_next": end_idx < len(products),
            "has_previous": page > 1,
        }

        # Cache the result
        cache.set(cache_key, result_data, 300)  # Cache for 5 minutes

        # Track search for analytics
        track_search_analytics(request, query, category, len(products))

        return Response(result_data)

    except Exception as e:
        return Response(
            {
                "error": f"Search failed: {str(e)}",
                "products": [],
                "total_count": 0,
                "search_query": query,
                "sources": [],
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["GET"])
@permission_classes([AllowAny])
def external_product_detail(request, product_id):
    """Get detailed information for an external product"""

    try:
        # Try to get from cache first
        cache_key = f"product_detail_{product_id}"
        cached_product = cache.get(cache_key)

        if cached_product:
            # Track view
            track_product_view(request, external_product_id=product_id)
            return Response(cached_product)

        # If not cached, we need to search for the product
        # This is a limitation - we'd need to store more metadata to retrieve single products
        return Response(
            {"error": "Product details not available. Please search to view products."},
            status=status.HTTP_404_NOT_FOUND,
        )

    except Exception as e:
        return Response(
            {"error": f"Failed to get product details: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["POST", "DELETE"])
@permission_classes([IsAuthenticated])
def external_favorite_toggle(request):
    """Add or remove external product from favorites"""

    external_product_id = request.data.get("external_product_id")
    product_data = request.data.get("product_data", {})

    if not external_product_id:
        return Response(
            {"error": "external_product_id is required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        favorite, created = UserFavorite.objects.get_or_create(
            user=request.user,
            external_product_id=external_product_id,
            defaults={"product_data": product_data},
        )

        if request.method == "DELETE" or not created:
            favorite.delete()
            return Response(
                {"message": "Product removed from favorites", "is_favorited": False}
            )
        else:
            return Response(
                {
                    "message": "Product added to favorites",
                    "is_favorited": True,
                    "favorite_id": str(favorite.id),
                }
            )

    except Exception as e:
        return Response(
            {"error": f"Failed to toggle favorite: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def external_user_favorites(request):
    """Get user's favorited external products"""

    try:
        favorites = UserFavorite.objects.filter(
            user=request.user, external_product_id__isnull=False
        ).order_by("-created_at")

        serializer = UserFavoriteExternalSerializer(favorites, many=True)
        return Response(
            {"favorites": serializer.data, "total_count": favorites.count()}
        )

    except Exception as e:
        return Response(
            {"error": f"Failed to get favorites: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["GET"])
@permission_classes([AllowAny])
def search_suggestions(request):
    """Get search suggestions based on popular queries"""

    try:
        query = request.GET.get("q", "").strip()

        # Get popular searches
        popular_searches = (
            SearchHistory.objects.values("query")
            .annotate(count=Count("query"))
            .order_by("-count")[:10]
        )

        suggestions = []
        if query:
            # Filter suggestions that contain the query
            for search in popular_searches:
                if query.lower() in search["query"].lower():
                    suggestions.append(
                        {"query": search["query"], "popularity": search["count"]}
                    )
        else:
            # Return top suggestions
            suggestions = [
                {"query": search["query"], "popularity": search["count"]}
                for search in popular_searches
            ]

        return Response({"suggestions": suggestions[:5]})  # Limit to 5 suggestions

    except Exception as e:
        return Response(
            {"error": f"Failed to get suggestions: {str(e)}", "suggestions": []}
        )


@api_view(["GET"])
@permission_classes([AllowAny])
def trending_searches(request):
    """Get trending search queries"""

    try:
        from django.utils import timezone
        from datetime import timedelta

        # Get searches from last 7 days
        week_ago = timezone.now() - timedelta(days=7)

        trending = (
            SearchHistory.objects.filter(searched_at__gte=week_ago)
            .values("query")
            .annotate(count=Count("query"))
            .order_by("-count")[:10]
        )

        return Response(
            {
                "trending_searches": [
                    {"query": search["query"], "count": search["count"]}
                    for search in trending
                ]
            }
        )

    except Exception as e:
        return Response(
            {
                "error": f"Failed to get trending searches: {str(e)}",
                "trending_searches": [],
            }
        )


def track_search_analytics(request, query, category=None, results_count=0):
    """Track search for analytics"""
    try:
        SearchHistory.objects.create(
            user=request.user if request.user.is_authenticated else None,
            query=query,
            category_id=category if category else None,
            results_count=results_count,
            ip_address=get_client_ip(request),
        )
    except Exception:
        pass  # Don't fail if analytics tracking fails


def track_product_view(request, product=None, external_product_id=None):
    """Track product view for analytics"""
    try:
        ProductView.objects.create(
            product=product,
            external_product_id=external_product_id,
            user=request.user if request.user.is_authenticated else None,
            ip_address=get_client_ip(request),
        )
    except Exception:
        pass  # Don't fail if analytics tracking fails


def get_client_ip(request):
    """Get client IP address"""
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        ip = x_forwarded_for.split(",")[0]
    else:
        ip = request.META.get("REMOTE_ADDR")
    return ip


@api_view(["GET"])
@permission_classes([AllowAny])
def external_featured_products(request):
    """Get featured products from cache or generate from working sources"""

    try:
        # Get featured products from cache or generate them
        cache_key = "featured_external_products"
        featured = cache.get(cache_key)

        if not featured:
            # Use a more reliable approach - focus on Jumia which is working better
            featured = []
            searcher = MultiPlatformSearcher()

            # Popular search terms that tend to have good results
            reliable_queries = [
                "smartphone",
                "laptop",
                "headphones",
                "watch",
                "shoes",
                "clothing",
                "electronics",
                "books",
                "home",
            ]

            # Try multiple queries until we get enough products
            for query in reliable_queries:
                if len(featured) >= 16:  # Stop when we have enough
                    break

                try:
                    print(f"Generating featured products for: {query}")
                    products = searcher.search_and_sort_products(
                        query=query,
                        num_pages=1,
                        sort_criteria=[("rating", True), ("price", False)],
                    )

                    # Filter for products with good data (title, price, image)
                    quality_products = [
                        p
                        for p in products[:6]
                        if p.get("title") and p.get("price") and p.get("url")
                    ]

                    featured.extend(quality_products)
                    print(
                        f"Added {len(quality_products)} featured products from {query}"
                    )

                except Exception as e:
                    print(f"Error generating featured products for {query}: {e}")
                    continue

            # Shuffle to make it more random and limit to 12
            import random

            random.shuffle(featured)
            featured = featured[:12]

            # Cache for 30 minutes (shorter than before to get fresh content)
            cache.set(cache_key, featured, 1800)

        # Serialize results
        serializer = ExternalProductSerializer(
            featured,
            many=True,
            context={"request": request},
        )

        return Response({"featured_products": serializer.data})

    except Exception as e:
        print(f"Error in external_featured_products: {e}")
        return Response(
            {
                "error": f"Failed to get featured products: {str(e)}",
                "featured_products": [],
            }
        )


@api_view(["GET"])
@permission_classes([AllowAny])
def external_default_products(request):
    """Get default products for marketplace homepage - random selection from working sources"""

    try:
        # Check cache first
        cache_key = "default_marketplace_products"
        default_products = cache.get(cache_key)

        if not default_products:
            searcher = MultiPlatformSearcher()
            all_products = []

            # Use diverse search terms to get variety
            diverse_queries = [
                "electronics",
                "fashion",
                "home",
                "sports",
                "books",
                "beauty",
                "toys",
                "automotive",
                "garden",
                "kitchen",
            ]

            # Collect products from multiple queries
            for query in diverse_queries[:5]:  # Limit to 5 queries for performance
                try:
                    print(f"Collecting default products for: {query}")
                    products = searcher.search_and_sort_products(
                        query=query, num_pages=1, sort_criteria=[("rating", True)]
                    )

                    # Take best products from each category
                    quality_products = [
                        p
                        for p in products[:8]
                        if p.get("title") and p.get("price") and p.get("url")
                    ]
                    all_products.extend(quality_products)

                except Exception as e:
                    print(f"Error collecting default products for {query}: {e}")
                    continue

            # Randomize and limit
            import random

            random.shuffle(all_products)
            default_products = all_products[:20]  # Show 20 random products

            # Cache for 20 minutes
            cache.set(cache_key, default_products, 1200)

        # Serialize results
        serializer = ExternalProductSerializer(
            default_products,
            many=True,
            context={"request": request},
        )

        return Response(
            {
                "products": serializer.data,
                "total_count": len(serializer.data),
                "message": "Default marketplace products",
            }
        )

    except Exception as e:
        print(f"Error in external_default_products: {e}")
        return Response(
            {
                "error": f"Failed to get default products: {str(e)}",
                "products": [],
                "total_count": 0,
            }
        )
