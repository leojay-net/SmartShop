import React, { useState, useCallback } from 'react';
import Image from 'next/image';

interface SafeImageProps {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    className?: string;
    fallbackSrc?: string;
    maxRetries?: number;
    onError?: () => void;
    priority?: boolean;
    fill?: boolean;
    sizes?: string;
    placeholder?: 'blur' | 'empty';
    blurDataURL?: string;
}

// Cache for failed images to prevent repeated attempts
const failedImages = new Set<string>();
const retryCount = new Map<string, number>();

const SafeImage: React.FC<SafeImageProps> = ({
    src,
    alt,
    width = 300,
    height = 300,
    className = '',
    fallbackSrc = '/placeholder-product.svg',
    maxRetries = 2,
    onError,
    priority = false,
    fill = false,
    sizes,
    placeholder = 'empty',
    blurDataURL,
}) => {
    const [currentSrc, setCurrentSrc] = useState(src);
    const [hasError, setHasError] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const handleError = useCallback(() => {
        console.warn(`[SafeImage] Failed to load image: ${currentSrc}`);

        // Mark this image as failed
        failedImages.add(src);

        // Increment retry count
        const currentRetries = retryCount.get(src) || 0;
        retryCount.set(src, currentRetries + 1);

        // If we've exceeded max retries, use fallback
        if (currentRetries >= maxRetries) {
            console.warn(`[SafeImage] Max retries (${maxRetries}) reached for ${src}, using fallback`);
            setCurrentSrc(fallbackSrc);
            setHasError(true);
        } else {
            // Try again with a delay - but don't add query params to avoid Next.js optimization issues
            setTimeout(() => {
                console.log(`[SafeImage] Retrying image load (attempt ${currentRetries + 1}): ${src}`);
                // Force re-render by setting state, but keep original src
                setCurrentSrc('');
                setTimeout(() => setCurrentSrc(src), 100);
            }, 1000 * (currentRetries + 1)); // Exponential backoff
        }

        setIsLoading(false);
        onError?.();
    }, [currentSrc, src, fallbackSrc, maxRetries, onError]);

    const handleLoad = useCallback(() => {
        setIsLoading(false);
        // Reset retry count on successful load
        retryCount.delete(src);
        failedImages.delete(src);
    }, [src]);

    // If this image has already failed multiple times, use fallback immediately
    if (failedImages.has(src) && (retryCount.get(src) || 0) >= maxRetries) {
        return (
            <div className={`relative ${className}`} style={{ width, height }}>
                <Image
                    src={fallbackSrc}
                    alt={alt}
                    width={fill ? undefined : width}
                    height={fill ? undefined : height}
                    fill={fill}
                    className="object-cover"
                    priority={priority}
                    sizes={sizes}
                    placeholder={placeholder}
                    blurDataURL={blurDataURL}
                />
                <div className="absolute inset-0 bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
                    Image unavailable
                </div>
            </div>
        );
    }

    return (
        <div className={`relative ${className}`} style={{ width: fill ? undefined : width, height: fill ? undefined : height }}>
            {(isLoading || !currentSrc) && (
                <div className="absolute inset-0 bg-gray-100 animate-pulse flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                </div>
            )}
            {currentSrc && (
                <Image
                    src={currentSrc}
                    alt={alt}
                    width={fill ? undefined : width}
                    height={fill ? undefined : height}
                    fill={fill}
                    className={`object-cover ${isLoading || !currentSrc ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
                    onError={handleError}
                    onLoad={handleLoad}
                    priority={priority}
                    sizes={sizes}
                    placeholder={placeholder}
                    blurDataURL={blurDataURL}
                    unoptimized={hasError} // Disable optimization for fallback images
                />
            )}
        </div>
    );
};

export default SafeImage;
