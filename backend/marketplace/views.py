from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Q, F
from django.utils.text import slugify
from chat.utils.products import MultiPlatformSearcher
from .models import Category, Product, FeaturedProduct, UserFavorite, ProductView
from .serializers import (
    CategorySerializer,
    ProductListSerializer,
    ProductDetailSerializer,
    FeaturedProductSerializer,
    UserFavoriteSerializer,
    SearchResultSerializer,
)


class CategoryListView(generics.ListAPIView):
    """List all active categories"""

    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]


class ProductListView(generics.ListAPIView):
    """List products with filtering and search"""

    serializer_class = ProductListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Product.objects.filter(is_available=True)

        # Filter by category
        category_slug = self.request.query_params.get("category")
        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)

        # Filter by source
        source = self.request.query_params.get("source")
        if source:
            queryset = queryset.filter(source__icontains=source)

        # Search in title and description
        search = self.request.query_params.get("search")
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )

        # Filter featured/trending
        featured = self.request.query_params.get("featured")
        if featured and featured.lower() == "true":
            queryset = queryset.filter(is_featured=True)

        trending = self.request.query_params.get("trending")
        if trending and trending.lower() == "true":
            queryset = queryset.filter(is_trending=True)

        # Ordering
        ordering = self.request.query_params.get("ordering", "-created_at")
        valid_orderings = [
            "price",
            "-price",
            "rating",
            "-rating",
            "created_at",
            "-created_at",
            "title",
            "-title",
        ]
        if ordering in valid_orderings:
            queryset = queryset.order_by(ordering)

        return queryset


class ProductDetailView(generics.RetrieveAPIView):
    """Get detailed product information"""

    queryset = Product.objects.filter(is_available=True)
    serializer_class = ProductDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def retrieve(self, request, *args, **kwargs):
        product = self.get_object()

        # Track product view
        if request.user.is_authenticated:
            ProductView.objects.get_or_create(
                product=product,
                user=request.user,
                ip_address=self.get_client_ip(request),
                defaults={"ip_address": self.get_client_ip(request)},
            )

        # Increment view count
        Product.objects.filter(id=product.id).update(views_count=F("views_count") + 1)

        return super().retrieve(request, *args, **kwargs)

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
        if x_forwarded_for:
            ip = x_forwarded_for.split(",")[0]
        else:
            ip = request.META.get("REMOTE_ADDR")
        return ip


class FeaturedProductsView(generics.ListAPIView):
    """List featured products for homepage"""

    queryset = FeaturedProduct.objects.filter(
        is_active=True, product__is_available=True
    )
    serializer_class = FeaturedProductSerializer
    permission_classes = [AllowAny]


@api_view(["GET"])
@permission_classes([AllowAny])
def live_search(request):
    """Live search products from external APIs"""
    query = request.GET.get("q", "")
    if not query:
        return Response(
            {"error": 'Query parameter "q" is required'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        searcher = MultiPlatformSearcher()
        sort_criteria = [("price", False), ("rating", True)]

        # Search external APIs
        results = searcher.search_and_sort_products(
            query, num_pages=2, sort_criteria=sort_criteria
        )

        # Limit results to 20 for performance
        limited_results = results[:20]

        # Convert to our serializer format
        formatted_results = []
        for product in limited_results:
            formatted_product = {
                "title": product.get("title", ""),
                "url": product.get("url", ""),
                "image": product.get("image", ""),
                "price": product.get("price", ""),
                "original_price": product.get("original_price", ""),
                "rating": product.get("rating"),
                "rating_count": product.get("number_of_ratings"),
                "source": product.get("source", ""),
                "shipping_info": product.get("shipping", ""),
                "is_sponsored": product.get("is_sponsored", False),
            }
            formatted_results.append(formatted_product)

        serializer = SearchResultSerializer(formatted_results, many=True)

        return Response(
            {
                "query": query,
                "count": len(formatted_results),
                "results": serializer.data,
            }
        )

    except Exception as e:
        return Response(
            {"error": f"Search failed: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["GET"])
@permission_classes([AllowAny])
def trending_products(request):
    """Get trending products"""
    trending = Product.objects.filter(is_trending=True, is_available=True).order_by(
        "-views_count", "-created_at"
    )[:12]

    serializer = ProductListSerializer(trending, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def category_products(request, category_slug):
    """Get products by category"""
    category = get_object_or_404(Category, slug=category_slug, is_active=True)

    products = Product.objects.filter(category=category, is_available=True).order_by(
        "-created_at"
    )

    # Pagination
    page_size = int(request.GET.get("page_size", 20))
    page = int(request.GET.get("page", 1))
    start = (page - 1) * page_size
    end = start + page_size

    paginated_products = products[start:end]
    serializer = ProductListSerializer(paginated_products, many=True)

    return Response(
        {
            "category": CategorySerializer(category).data,
            "products": serializer.data,
            "total_count": products.count(),
            "page": page,
            "page_size": page_size,
            "has_next": end < products.count(),
        }
    )


# User Favorites (Protected Routes)
class UserFavoritesView(generics.ListCreateAPIView):
    """List and add user favorites"""

    serializer_class = UserFavoriteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserFavorite.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        product_id = self.request.data.get("product_id")
        product = get_object_or_404(Product, id=product_id, is_available=True)
        serializer.save(user=self.request.user, product=product)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def remove_favorite(request, product_id):
    """Remove product from favorites"""
    try:
        favorite = UserFavorite.objects.get(user=request.user, product_id=product_id)
        favorite.delete()
        return Response({"message": "Product removed from favorites"})
    except UserFavorite.DoesNotExist:
        return Response(
            {"error": "Product not in favorites"}, status=status.HTTP_404_NOT_FOUND
        )
