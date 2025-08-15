'use client';

import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, StarIcon, HeartIcon, ShoppingCartIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import SmartImage from '@/components/ui/SmartImage';
import { MarketplaceProduct } from '@/types';

// External Product interface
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

interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: MarketplaceProduct | ExternalProduct | null;
    onFavoriteToggle: () => void;
    isFavorite: boolean;
    favoriteLoading: boolean;
}

// Type guard to check if product is external
function isExternalProduct(product: MarketplaceProduct | ExternalProduct): product is ExternalProduct {
    return 'source' in product && 'url' in product;
}

export default function ProductModal({
    isOpen,
    onClose,
    product,
    onFavoriteToggle,
    isFavorite,
    favoriteLoading
}: ProductModalProps) {
    if (!product) return null;

    const formatPrice = (price: string) => {
        if (isExternalProduct(product)) {
            return price; // External products already have formatted prices
        }
        return price;
    };

    const renderRating = () => {
        if (isExternalProduct(product) && product.rating) {
            const rating = parseFloat(product.rating);
            const stars = Math.round(rating);

            return (
                <div className="flex items-center space-x-2">
                    <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                            i < stars ? (
                                <StarSolidIcon key={i} className="w-4 h-4 text-yellow-400" />
                            ) : (
                                <StarIcon key={i} className="w-4 h-4 text-gray-300" />
                            )
                        ))}
                    </div>
                    <span className="text-sm text-gray-600">
                        {product.rating} ({product.number_of_ratings || '0'} reviews)
                    </span>
                </div>
            );
        }
        return null;
    };

    const handleExternalLink = () => {
        if (isExternalProduct(product)) {
            window.open(product.url, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black bg-opacity-25" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                                {/* Header */}
                                <div className="flex items-center justify-between mb-6">
                                    <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900">
                                        Product Details
                                    </Dialog.Title>
                                    <button
                                        onClick={onClose}
                                        className="text-gray-400 hover:text-gray-500 transition-colors"
                                    >
                                        <XMarkIcon className="w-6 h-6" />
                                    </button>
                                </div>

                                {/* Content */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    {/* Image Section */}
                                    <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                                        <SmartImage
                                            src={isExternalProduct(product) ? product.image || '' : product.image_url || ''}
                                            alt={isExternalProduct(product) ? product.title : product.name}
                                            width={500}
                                            height={500}
                                            className="product-image w-full h-full object-cover"
                                        />
                                    </div>

                                    {/* Details Section */}
                                    <div className="space-y-6">
                                        <div>
                                            <h1 className="text-2xl font-bold text-gray-900 mb-2">
                                                {isExternalProduct(product) ? product.title : product.name}
                                            </h1>

                                            {isExternalProduct(product) && (
                                                <div className="flex items-center space-x-2 mb-4">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                        {product.source}
                                                    </span>
                                                    {product.discount_percentage && (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                            {product.discount_percentage}% off
                                                        </span>
                                                    )}
                                                </div>
                                            )}

                                            {renderRating()}
                                        </div>

                                        <div className="text-3xl font-bold text-gray-900">
                                            {formatPrice(product.price)}
                                        </div>

                                        {!isExternalProduct(product) && product.description && (
                                            <div>
                                                <h3 className="text-sm font-medium text-gray-900 mb-2">Description</h3>
                                                <p className="text-gray-600">{product.description}</p>
                                            </div>
                                        )}

                                        {/* Action Buttons */}
                                        <div className="flex space-x-4">
                                            <button
                                                onClick={onFavoriteToggle}
                                                disabled={favoriteLoading}
                                                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${isFavorite
                                                    ? 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'
                                                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                                                    }`}
                                            >
                                                {isFavorite ? (
                                                    <HeartSolidIcon className="w-5 h-5" />
                                                ) : (
                                                    <HeartIcon className="w-5 h-5" />
                                                )}
                                                <span>{isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}</span>
                                            </button>

                                            {isExternalProduct(product) ? (
                                                <button
                                                    onClick={handleExternalLink}
                                                    className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                                >
                                                    <ArrowTopRightOnSquareIcon className="w-5 h-5" />
                                                    <span>View on {product.source}</span>
                                                </button>
                                            ) : (
                                                <button className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                                    <ShoppingCartIcon className="w-5 h-5" />
                                                    <span>Add to Cart</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
