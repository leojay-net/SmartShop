import React from 'react';
import Image from 'next/image';
import ExternalImage from './ExternalImage';

interface SmartImageProps {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    className?: string;
    fallbackSrc?: string;
    maxRetries?: number;
    onError?: () => void;
    fill?: boolean;
    sizes?: string;
    priority?: boolean;
    style?: React.CSSProperties;
}

// List of domains that should use regular img tags instead of Next.js optimization
const EXTERNAL_DOMAINS = [
    'ng.jumia.is',
    'm.media-amazon.com',
    'images-na.ssl-images-amazon.com',
    'ae01.alicdn.com',
    'i.ebayimg.com',
    'static-01.daraz.pk',
    'ssl-images-amazon.com',
    'alicdn.com',
    'jumia.is'
];

// Check if URL is from an external domain that might cause optimization issues
function isExternalDomain(url: string): boolean {
    try {
        const urlObj = new URL(url);
        return EXTERNAL_DOMAINS.some(domain => urlObj.hostname.includes(domain));
    } catch {
        return false;
    }
}

// Check if URL is a local/relative path
function isLocalImage(url: string): boolean {
    return url.startsWith('/') || url.startsWith('./') || url.startsWith('../') || !url.includes('://');
}

const SmartImage: React.FC<SmartImageProps> = (props) => {
    const { src, alt, ...restProps } = props;

    // Use regular img for external domains that might cause issues
    if (isExternalDomain(src) || (!isLocalImage(src) && src.includes('http'))) {
        return (
            <ExternalImage
                src={src}
                alt={alt}
                {...restProps}
            />
        );
    }

    // Use Next.js Image for local images and trusted domains
    return (
        <Image
            src={src}
            alt={alt}
            width={props.fill ? undefined : props.width}
            height={props.fill ? undefined : props.height}
            fill={props.fill}
            className={props.className}
            onError={props.onError}
            sizes={props.sizes}
            priority={props.priority}
            placeholder="empty"
            style={props.style}
        />
    );
};

export default SmartImage;
