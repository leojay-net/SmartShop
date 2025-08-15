'use client';

import { useState } from 'react';
import { MarketplaceProduct } from '@/types';
import { HeartIcon, ShoppingCartIcon, EyeIcon, StarIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import { marketplaceApi } from '@/services/api';
import toast from 'react-hot-toast';
import SmartImage from '@/components/ui/SmartImage';
import ProductModal from '@/components/marketplace/ProductModal';

// Extended interface to handle external products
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

interface ProductCardProps {
    product: MarketplaceProduct | ExternalProduct;
    featured?: boolean;
    viewMode?: 'grid' | 'list';
}

// Type guard to check if product is external
function isExternalProduct(product: MarketplaceProduct | ExternalProduct): product is ExternalProduct {
    return 'source' in product && 'url' in product;
}

export default function ProductCard({ product, featured = false, viewMode = 'grid' }: ProductCardProps) {
    const [isFavorite, setIsFavorite] = useState(
        isExternalProduct(product) ? product.is_favorited : false
    );
    const [favoriteLoading, setFavoriteLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);

    const handleFavoriteToggle = async () => {
        setFavoriteLoading(true);
        try {
            if (isExternalProduct(product)) {
                // Handle external product favorites
                const response = await marketplaceApi.toggleExternalFavorite(product.id, {
                    title: product.title,
                    price: product.price,
                    rating: product.rating,
                    url: product.url,
                    image: product.image,
                    source: product.source
                });

                if (response.success) {
                    setIsFavorite(response.data.is_favorited);
                    toast.success(response.message);
                } else {
                    toast.error(response.message);
                }
            } else {
                // Handle internal product favorites
                if (isFavorite) {
                    setIsFavorite(false);
                    toast.success('Removed from favorites');
                } else {
                    const response = await marketplaceApi.addToFavorites(product.id);
                    if (response.success) {
                        setIsFavorite(true);
                        toast.success('Added to favorites');
                    } else {
                        toast.error(response.message);
                    }
                }
            }
        } catch (error) {
            toast.error('Failed to update favorites');
        } finally {
            setFavoriteLoading(false);
        }
    };

    const handleProductClick = () => {
        setShowModal(true);
    };

    const formatPrice = (price: string) => {
        if (isExternalProduct(product)) {
            return price; // External products already have formatted prices
        }
        return price;
    };

    const formatRating = (rating?: string) => {
        if (!rating) return null;
        const numRating = parseFloat(rating);
        if (isNaN(numRating)) return null;
        return numRating;
    };

    const renderStars = (rating?: string) => {
        const numRating = formatRating(rating);
        if (numRating === null) return null;

        const stars = [];
        const fullStars = Math.floor(numRating);
        const hasHalfStar = numRating % 1 !== 0;

        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(
                    <StarSolidIcon key={i} className="w-4 h-4 text-yellow-400" />
                );
            } else if (i === fullStars && hasHalfStar) {
                stars.push(
                    <div key={i} className="relative w-4 h-4">
                        <StarIcon className="w-4 h-4 text-yellow-400 absolute" />
                        <div className="w-2 h-4 overflow-hidden">
                            <StarSolidIcon className="w-4 h-4 text-yellow-400" />
                        </div>
                    </div>
                );
            } else {
                stars.push(
                    <StarIcon key={i} className="w-4 h-4 text-gray-300" />
                );
            }
        }

        return stars;
    };

    if (viewMode === 'list') {
        return (
            <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex space-x-4">
                    <div
                        className="flex-shrink-0 w-24 h-24 bg-gray-200 rounded-lg overflow-hidden cursor-pointer"
                        onClick={handleProductClick}
                    >
                        {(isExternalProduct(product) ? product.image : product.image_url) ? (
                            <SmartImage
                                src={(isExternalProduct(product) ? product.image : product.image_url) || '/placeholder-product.svg'}
                                alt={isExternalProduct(product) ? product.title : product.name}
                                width={96}
                                height={96}
                                className="product-image w-full h-full object-cover"
                                fallbackSrc="/placeholder-product.svg"
                                maxRetries={1}
                            />
                        ) : (
                            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                <span className="text-gray-400">No Image</span>
                            </div>
                        )}
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                            <div className="flex-1 pr-4">
                                <h3
                                    className="text-lg font-medium text-gray-900 cursor-pointer hover:text-blue-600 line-clamp-2"
                                    onClick={handleProductClick}
                                >
                                    {isExternalProduct(product) ? product.title : product.name}
                                </h3>

                                {isExternalProduct(product) && (
                                    <div className="flex items-center mt-1 space-x-2">
                                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                                            {product.source}
                                        </span>
                                        {product.rating && (
                                            <div className="flex items-center space-x-1">
                                                <div className="flex items-center">
                                                    {renderStars(product.rating)}
                                                </div>
                                                <span className="text-sm text-gray-600">
                                                    {product.rating}
                                                    {product.number_of_ratings && ` (${product.number_of_ratings})`}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="mt-2 flex items-center space-x-4">
                                    <span className="text-xl font-bold text-gray-900">
                                        {formatPrice(isExternalProduct(product) ? product.price : product.price)}
                                    </span>

                                    {isExternalProduct(product) && product.discount_percentage && product.discount_percentage > 0 && (
                                        <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded">
                                            {product.discount_percentage}% off
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col space-y-2">
                                <button
                                    onClick={handleFavoriteToggle}
                                    disabled={favoriteLoading}
                                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                                >
                                    {isFavorite ? (
                                        <HeartSolidIcon className="w-5 h-5 text-red-500" />
                                    ) : (
                                        <HeartIcon className="w-5 h-5 text-gray-400" />
                                    )}
                                </button>

                                <button
                                    onClick={handleProductClick}
                                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    {isExternalProduct(product) ? 'View Product' : 'View Details'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Grid view
    return (
        <div className={`bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-200 ${featured ? 'ring-2 ring-blue-200' : ''}`}>
            {featured && (
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-center py-1 text-xs font-medium">
                    Featured
                </div>
            )}

            <div
                className="relative aspect-square bg-gray-200 cursor-pointer"
                onClick={handleProductClick}
            >
                {(isExternalProduct(product) ? product.image : product.image_url) ? (
                    <SmartImage
                        src={(isExternalProduct(product) ? product.image : product.image_url) || '/placeholder-product.svg'}
                        alt={isExternalProduct(product) ? product.title : product.name}
                        fill={true}
                        className="product-image object-cover w-full h-full"
                        fallbackSrc="/placeholder-product.svg"
                        maxRetries={1}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <ShoppingCartIcon className="w-16 h-16" />
                    </div>
                )}

                {/* Favorite Button */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleFavoriteToggle();
                    }}
                    disabled={favoriteLoading}
                    className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
                >
                    {isFavorite ? (
                        <HeartSolidIcon className="w-5 h-5 text-red-500" />
                    ) : (
                        <HeartIcon className="w-5 h-5 text-gray-400" />
                    )}
                </button>

                {/* Discount Badge for External Products */}
                {isExternalProduct(product) && product.discount_percentage && product.discount_percentage > 0 && (
                    <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                        -{product.discount_percentage}%
                    </div>
                )}

                {/* Source Badge for External Products */}
                {isExternalProduct(product) && (
                    <div className="absolute bottom-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                        {product.source}
                    </div>
                )}

                {/* Stock indicator for internal products */}
                {!isExternalProduct(product) && !product.is_available && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                        <span className="text-white font-medium">Out of Stock</span>
                    </div>
                )}
            </div>

            <div className="p-4">
                <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                        <h3
                            className="text-lg font-medium text-gray-900 line-clamp-2 cursor-pointer hover:text-blue-600"
                            title={isExternalProduct(product) ? product.title : product.name}
                            onClick={handleProductClick}
                        >
                            {isExternalProduct(product) ? product.title : product.name}
                        </h3>

                        {!isExternalProduct(product) && (
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                {product.description}
                            </p>
                        )}

                        {/* Rating for external products */}
                        {isExternalProduct(product) && product.rating && (
                            <div className="flex items-center mt-2 space-x-1">
                                <div className="flex items-center">
                                    {renderStars(product.rating)}
                                </div>
                                <span className="text-sm text-gray-600">
                                    {product.rating}
                                    {product.number_of_ratings && ` (${product.number_of_ratings})`}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-between mt-3">
                    <div>
                        <span className="text-2xl font-bold text-blue-600">
                            {formatPrice(isExternalProduct(product) ? product.price : `$${product.price}`)}
                        </span>

                        {!isExternalProduct(product) && (
                            <div className="flex items-center mt-1 text-xs text-gray-500">
                                <EyeIcon className="w-3 h-3 mr-1" />
                                {product.view_count} views
                            </div>
                        )}
                    </div>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleProductClick();
                        }}
                        disabled={!isExternalProduct(product) && !product.is_available}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                    >
                        {isExternalProduct(product)
                            ? 'View Product'
                            : product.is_available
                                ? 'Add to Cart'
                                : 'Out of Stock'
                        }
                    </button>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                    {isExternalProduct(product) ? (
                        <span>External Product</span>
                    ) : (
                        <>
                            <span>{product.category.name}</span>
                            <span>{product.stock_quantity} in stock</span>
                        </>
                    )}
                </div>
            </div>

            {/* Product Modal */}
            <ProductModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                product={product}
                onFavoriteToggle={handleFavoriteToggle}
                isFavorite={isFavorite}
                favoriteLoading={favoriteLoading}
            />
        </div>
    );
}
