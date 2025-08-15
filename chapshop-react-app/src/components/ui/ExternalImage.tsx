import React, { useState, useCallback, useEffect } from 'react';
import { imageMonitor } from '@/utils/image-monitor';

interface ExternalImageProps {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    className?: string;
    fallbackSrc?: string;
    maxRetries?: number;
    onError?: () => void;
    style?: React.CSSProperties;
}

// Cache for failed images to prevent repeated attempts
const failedImages = new Set<string>();
const retryCount = new Map<string, number>();

const ExternalImage: React.FC<ExternalImageProps> = ({
    src,
    alt,
    width = 300,
    height = 300,
    className = '',
    fallbackSrc = '/placeholder-product.svg',
    maxRetries = 1,
    onError,
    style,
}) => {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [imageSrc, setImageSrc] = useState<string>('');

    // Check if image has already failed too many times
    const shouldUseFallback = failedImages.has(src) && (retryCount.get(src) || 0) >= maxRetries;

    const handleImageLoad = useCallback(() => {
        setIsLoading(false);
        setHasError(false);
        // Reset retry count on successful load
        retryCount.delete(src);
        failedImages.delete(src);

        // Record successful load
        const currentRetries = retryCount.get(src) || 0;
        imageMonitor.recordSuccess(src, currentRetries);
    }, [src]);

    const handleImageError = useCallback(() => {
        const currentRetries = retryCount.get(src) || 0;
        console.warn(`[ExternalImage] Failed to load image: ${src}`);

        retryCount.set(src, currentRetries + 1);

        if (currentRetries >= maxRetries) {
            console.warn(`[ExternalImage] Max retries (${maxRetries}) reached for ${src}, using fallback`);
            failedImages.add(src);
            setImageSrc(fallbackSrc);
            setHasError(true);

            // Record failure
            imageMonitor.recordFailure(src, `Max retries reached (${maxRetries})`, currentRetries + 1);
        } else {
            // Retry with exponential backoff
            setTimeout(() => {
                console.log(`[ExternalImage] Retrying image load (attempt ${currentRetries + 1}): ${src}`);
                setImageSrc('');
                setTimeout(() => setImageSrc(src), 100);
            }, 1000 * (currentRetries + 1));
        }

        setIsLoading(false);
        onError?.();
    }, [src, fallbackSrc, maxRetries, onError]);

    useEffect(() => {
        if (shouldUseFallback) {
            setImageSrc(fallbackSrc);
            setHasError(true);
            setIsLoading(false);
        } else {
            setImageSrc(src);
            setIsLoading(true);
            setHasError(false);

            // Start monitoring this image load
            imageMonitor.startLoad(src);
        }
    }, [src, fallbackSrc, shouldUseFallback]);

    const containerStyle: React.CSSProperties = {
        width: width || '100%',
        height: height || 'auto',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f3f4f6',
        ...style,
    };

    const imageStyle: React.CSSProperties = {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        transition: 'opacity 0.3s ease',
        opacity: isLoading ? 0 : 1,
    };

    return (
        <div className={`relative ${className}`} style={containerStyle}>
            {isLoading && (
                <div className="absolute inset-0 bg-gray-100 animate-pulse flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                </div>
            )}

            {imageSrc && (
                <img
                    src={imageSrc}
                    alt={alt}
                    style={imageStyle}
                    onLoad={handleImageLoad}
                    onError={handleImageError}
                    loading="lazy"
                />
            )}

            {hasError && (
                <div className="absolute inset-0 bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
                    <div className="text-center">
                        <div className="w-16 h-16 mx-auto mb-2 opacity-50">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                            </svg>
                        </div>
                        <span>Image unavailable</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExternalImage;
