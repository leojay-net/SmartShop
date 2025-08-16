'use client';

import { useEffect, useState } from 'react';
import { marketplaceApi } from '@/services/api';
import { Category, MarketplaceProduct, FeaturedProduct, PaginatedResponse } from '@/types';
import ProductCard from '@/components/marketplace/ProductCard';
import { MagnifyingGlassIcon, FunnelIcon, Squares2X2Icon, ListBulletIcon } from '@heroicons/react/24/outline';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import SearchBar from '@/components/marketplace/SearchBar';
import CategoryFilter from '@/components/marketplace/CategoryFilter';

// External Product interface for API responses
interface ExternalProduct {
    id: string;
    title: string;
    price: string;
    rating?: string;
    number_of_ratings?: string;
    url: string;
    image?: string;
    source: string;
    slug: string;
    is_favorited: boolean;
    discount_percentage?: number;
}

interface ExternalSearchResponse {
    products: ExternalProduct[];
    total_count: number;
    search_query: string;
    sources: string[];
    search_time?: number;
    page: number;
    has_next: boolean;
    has_previous: boolean;
}

export default function MarketplacePage() {
    const [products, setProducts] = useState<ExternalProduct[]>([]);
    const [featuredProducts, setFeaturedProducts] = useState<ExternalProduct[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [selectedSource, setSelectedSource] = useState<string>('');
    const [sortBy, setSortBy] = useState<string>('rating');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [hasNext, setHasNext] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [searchTime, setSearchTime] = useState<number>(0);
    const [availableSources, setAvailableSources] = useState<string[]>([]);

    useEffect(() => {
        // Check for search parameter in URL
        const urlParams = new URLSearchParams(window.location.search);
        const searchParam = urlParams.get('search');
        if (searchParam) {
            setSearchQuery(searchParam);
        }
        initializeMarketplace();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            loadProducts();
        }
    }, [searchQuery, selectedCategory, selectedSource, sortBy, currentPage]);

    const initializeMarketplace = async () => {
        setLoading(true);
        try {
            const [categoriesResponse, featuredResponse, defaultResponse] = await Promise.all([
                marketplaceApi.getExternalCategories(),
                marketplaceApi.getExternalFeaturedProducts(),
                marketplaceApi.getDefaultProducts()
            ]);

            if (categoriesResponse.success) {
                setCategories(categoriesResponse.data);
            }

            if (featuredResponse.success) {
                setFeaturedProducts(featuredResponse.data);
            }

            // Load default products when no search query is present
            if (!searchQuery && defaultResponse.success) {
                setProducts(defaultResponse.data);
                setTotalCount(defaultResponse.data.length);
                setAvailableSources(['Jumia', 'Amazon', 'AliExpress']); // Show all possible sources
            }
        } catch (error) {
            console.error('Failed to initialize marketplace:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadProducts = async (query?: string, page = 1, append = false) => {
        const searchTerm = query || searchQuery;

        if (!searchTerm) {
            return;
        }

        if (append) {
            setLoadingMore(true);
        } else {
            setLoading(true);
        }

        try {
            const params = {
                search: searchTerm,
                category: selectedCategory || undefined,
                source: selectedSource || undefined,
                ordering: sortBy,
                page
            };

            const response = await marketplaceApi.searchProducts(params);

            if (response.success) {
                const data = response.data as ExternalSearchResponse;

                if (append) {
                    setProducts(prev => [...prev, ...data.products]);
                } else {
                    setProducts(data.products);
                    setSearchQuery(searchTerm);
                }

                setTotalCount(data.total_count);
                setHasNext(data.has_next);
                setCurrentPage(data.page);
                setSearchTime(data.search_time || 0);
                setAvailableSources(data.sources || []);
            }
        } catch (error) {
            console.error('Failed to load products:', error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    const handleSearch = (query: string) => {
        if (query.trim()) {
            setCurrentPage(1);
            loadProducts(query, 1);
        }
    };

    const handleCategoryChange = (categorySlug: string) => {
        setSelectedCategory(categorySlug);
        setCurrentPage(1);
        if (searchQuery) {
            loadProducts(searchQuery, 1);
        }
    };

    const handleSourceChange = (source: string) => {
        setSelectedSource(source);
        setCurrentPage(1);
        if (searchQuery) {
            loadProducts(searchQuery, 1);
        }
    };

    const handleSortChange = (sort: string) => {
        setSortBy(sort);
        setCurrentPage(1);
        if (searchQuery) {
            loadProducts(searchQuery, 1);
        }
    };

    const loadMore = () => {
        if (hasNext && !loadingMore && searchQuery) {
            loadProducts(searchQuery, currentPage + 1, true);
        }
    };

    if (loading && products.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50">
                <LoadingSkeleton />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">ChatShop Marketplace</h1>
                            <p className="text-gray-600">Discover amazing products with AI-powered assistance</p>
                        </div>

                        <div className="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
                            <SearchBar onSearch={handleSearch} />

                            <div className="flex space-x-2">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
                                >
                                    <Squares2X2Icon className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
                                >
                                    <ListBulletIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Featured Products */}
            {featuredProducts.length > 0 && !searchQuery && (
                <div className="bg-white py-8">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Products</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {featuredProducts.slice(0, 4).map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    featured={true}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="lg:grid lg:grid-cols-4 lg:gap-8">
                    {/* Sidebar */}
                    <div className="hidden lg:block">
                        <div className="bg-white rounded-lg shadow p-6">
                            <CategoryFilter
                                categories={categories}
                                selectedCategory={selectedCategory}
                                onCategoryChange={handleCategoryChange}
                            />

                            {/* Source Filter */}
                            {availableSources.length > 0 && (
                                <div className="mt-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Filter by Source
                                    </label>
                                    <select
                                        value={selectedSource}
                                        onChange={(e) => handleSourceChange(e.target.value)}
                                        className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-gray-900 bg-white"
                                    >
                                        <option value="">All Sources</option>
                                        {availableSources.map((source) => (
                                            <option key={source} value={source}>
                                                {source.charAt(0).toUpperCase() + source.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="mt-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Sort By
                                </label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => handleSortChange(e.target.value)}
                                    className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-gray-900 bg-white"
                                >
                                    <option value="rating">Best Rating</option>
                                    <option value="rating_asc">Lowest Rating</option>
                                    <option value="price_asc">Price: Low to High</option>
                                    <option value="price_desc">Price: High to Low</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    {/* Products Grid */}
                    <div className="lg:col-span-3">
                        <div className="bg-white rounded-lg shadow">
                            <div className="p-6">
                                {/* Search Results Header */}
                                {searchQuery && (
                                    <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h3 className="text-lg font-medium text-blue-900">
                                                    Search Results for &quot;{searchQuery}&quot;
                                                </h3>
                                                <p className="text-blue-700">
                                                    {totalCount} products found{searchTime > 0 && ` in ${searchTime}s`}
                                                    {availableSources.length > 0 && (
                                                        <span className="ml-2">
                                                            from {availableSources.join(', ')}
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    setSearchQuery('');
                                                    setProducts([]);
                                                    initializeMarketplace();
                                                }}
                                                className="text-blue-600 hover:text-blue-800"
                                            >
                                                Clear Search
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        {searchQuery ? `Search Results (${totalCount})` : `Marketplace Products (${totalCount})`}
                                    </h3>

                                    {/* Mobile filters */}
                                    <div className="flex lg:hidden space-x-2">
                                        <button className="flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                                            <FunnelIcon className="w-4 h-4 mr-2" />
                                            Filters
                                        </button>
                                    </div>
                                </div>

                                {!searchQuery && products.length === 0 && !loading ? (
                                    <div className="text-center py-12">
                                        <MagnifyingGlassIcon className="mx-auto h-12 w-12 text-gray-400" />
                                        <h3 className="mt-4 text-lg font-medium text-gray-900">Explore our marketplace</h3>
                                        <p className="mt-2 text-gray-500">
                                            Search for products from Amazon, AliExpress, and Jumia, or browse our featured selections.
                                        </p>
                                    </div>
                                ) : products.length === 0 && !loading ? (
                                    <div className="text-center py-12">
                                        <MagnifyingGlassIcon className="mx-auto h-12 w-12 text-gray-400" />
                                        <h3 className="mt-4 text-lg font-medium text-gray-900">No products found</h3>
                                        <p className="mt-2 text-gray-500">
                                            Try adjusting your search criteria or browse different categories.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <div className={`grid gap-6 ${viewMode === 'grid'
                                            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                                            : 'grid-cols-1'
                                            }`}>
                                            {products.map((product) => (
                                                <ProductCard
                                                    key={product.id}
                                                    product={product}
                                                    viewMode={viewMode}
                                                />
                                            ))}
                                        </div>

                                        {hasNext && (
                                            <div className="mt-8 text-center">
                                                <button
                                                    onClick={loadMore}
                                                    disabled={loadingMore}
                                                    className="inline-flex items-center px-6 py-3 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {loadingMore ? 'Loading...' : 'Load More Products'}
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
