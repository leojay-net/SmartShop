// Debug utilities for image loading issues
import { imageMonitor } from './image-monitor';

export function debugImageLoading() {
    console.log('🔍 Image Loading Debug Information');
    console.log('=====================================');

    // Print current performance report
    imageMonitor.printReport();

    // Check Next.js image optimization status
    console.log('\n📋 Next.js Configuration Check:');
    console.log('- Check next.config.ts for remotePatterns');
    console.log('- Verify external domains are allowed');
    console.log('- Check if unoptimized flag is needed');

    // Performance tips
    console.log('\n💡 Performance Tips:');
    console.log('- Use SmartImage for automatic optimization detection');
    console.log('- Limit retry attempts to prevent excessive requests');
    console.log('- Use placeholder/fallback images for failed loads');
    console.log('- Monitor network tab for _next/image optimization errors');

    // Common issues
    console.log('\n⚠️ Common Issues:');
    console.log('- "_next/image?url= parameter is not allowed" - Domain not in remotePatterns');
    console.log('- Excessive retries - Check retry logic and maxRetries setting');
    console.log('- Slow loading - Consider image compression or CDN');

    return imageMonitor.getStats();
}

export function clearImageCache() {
    console.log('🧹 Clearing image caches...');

    // Clear performance metrics
    imageMonitor.clearMetrics();

    // Clear browser cache for images (if possible)
    if ('caches' in window) {
        caches.keys().then(cacheNames => {
            cacheNames.forEach(cacheName => {
                if (cacheName.includes('image') || cacheName.includes('_next')) {
                    caches.delete(cacheName);
                    console.log(`Cleared cache: ${cacheName}`);
                }
            });
        });
    }

    console.log('✅ Image caches cleared');
}

export function testImageUrl(url: string): Promise<boolean> {
    return new Promise((resolve) => {
        const img = new Image();

        img.onload = () => {
            console.log(`✅ Image loads successfully: ${url}`);
            resolve(true);
        };

        img.onerror = () => {
            console.log(`❌ Image failed to load: ${url}`);
            resolve(false);
        };

        img.src = url;
    });
}

export async function testCommonImageUrls() {
    console.log('🧪 Testing common external image URLs...');

    const testUrls = [
        'https://ng.jumia.is/unsafe/fit-in/300x300/filters:fill(white)/product/42/028696/1.jpg',
        'https://m.media-amazon.com/images/I/41234567890.jpg',
        'https://ae01.alicdn.com/kf/H12345678901234567890.jpg',
        'https://i.ebayimg.com/images/g/ABC123/s-l300.jpg'
    ];

    const results = await Promise.all(
        testUrls.map(async (url) => ({
            url,
            success: await testImageUrl(url)
        }))
    );

    console.log('Test Results:', results);
    return results;
}

// Add to window for easy debugging
if (typeof window !== 'undefined') {
    (window as any).debugImageLoading = debugImageLoading;
    (window as any).clearImageCache = clearImageCache;
    (window as any).testImageUrl = testImageUrl;
    (window as any).testCommonImageUrls = testCommonImageUrls;
}
