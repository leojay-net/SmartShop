// Image Loading Performance Monitor
// This utility helps track and debug image loading issues

interface ImageLoadMetrics {
    url: string;
    loadTime: number;
    success: boolean;
    retryCount: number;
    timestamp: Date;
    errorMessage?: string;
}

class ImageLoadMonitor {
    private static instance: ImageLoadMonitor;
    private metrics: ImageLoadMetrics[] = [];
    private loadStartTimes = new Map<string, number>();

    static getInstance(): ImageLoadMonitor {
        if (!ImageLoadMonitor.instance) {
            ImageLoadMonitor.instance = new ImageLoadMonitor();
        }
        return ImageLoadMonitor.instance;
    }

    startLoad(url: string): void {
        this.loadStartTimes.set(url, Date.now());
        console.log(`[ImageMonitor] Starting load: ${url}`);
    }

    recordSuccess(url: string, retryCount: number = 0): void {
        const startTime = this.loadStartTimes.get(url) || Date.now();
        const loadTime = Date.now() - startTime;

        const metric: ImageLoadMetrics = {
            url,
            loadTime,
            success: true,
            retryCount,
            timestamp: new Date()
        };

        this.metrics.push(metric);
        this.loadStartTimes.delete(url);

        console.log(`[ImageMonitor] ✅ Loaded successfully: ${url} (${loadTime}ms, ${retryCount} retries)`);
    }

    recordFailure(url: string, errorMessage: string, retryCount: number = 0): void {
        const startTime = this.loadStartTimes.get(url) || Date.now();
        const loadTime = Date.now() - startTime;

        const metric: ImageLoadMetrics = {
            url,
            loadTime,
            success: false,
            retryCount,
            timestamp: new Date(),
            errorMessage
        };

        this.metrics.push(metric);

        console.log(`[ImageMonitor] ❌ Failed to load: ${url} (${loadTime}ms, ${retryCount} retries) - ${errorMessage}`);
    }

    getStats(): {
        totalRequests: number;
        successRate: number;
        averageLoadTime: number;
        failedUrls: string[];
        excessiveRetries: string[];
    } {
        const totalRequests = this.metrics.length;
        const successfulRequests = this.metrics.filter(m => m.success).length;
        const successRate = totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 0;

        const loadTimes = this.metrics
            .filter(m => m.success)
            .map(m => m.loadTime);
        const averageLoadTime = loadTimes.length > 0
            ? loadTimes.reduce((a, b) => a + b, 0) / loadTimes.length
            : 0;

        const failedUrls = this.metrics
            .filter(m => !m.success)
            .map(m => m.url);

        const excessiveRetries = this.metrics
            .filter(m => m.retryCount > 2)
            .map(m => m.url);

        return {
            totalRequests,
            successRate,
            averageLoadTime,
            failedUrls: [...new Set(failedUrls)],
            excessiveRetries: [...new Set(excessiveRetries)]
        };
    }

    printReport(): void {
        const stats = this.getStats();

        console.group('[ImageMonitor] Performance Report');
        console.log(`📊 Total Requests: ${stats.totalRequests}`);
        console.log(`✅ Success Rate: ${stats.successRate.toFixed(1)}%`);
        console.log(`⏱️ Average Load Time: ${stats.averageLoadTime.toFixed(0)}ms`);

        if (stats.failedUrls.length > 0) {
            console.warn(`❌ Failed URLs (${stats.failedUrls.length}):`);
            stats.failedUrls.forEach(url => console.warn(`  - ${url}`));
        }

        if (stats.excessiveRetries.length > 0) {
            console.warn(`🔄 URLs with excessive retries (${stats.excessiveRetries.length}):`);
            stats.excessiveRetries.forEach(url => console.warn(`  - ${url}`));
        }

        console.groupEnd();
    }

    clearMetrics(): void {
        this.metrics = [];
        this.loadStartTimes.clear();
        console.log('[ImageMonitor] Metrics cleared');
    }
}

// Global utility functions
export const imageMonitor = ImageLoadMonitor.getInstance();

// Add to window for debugging in browser console
if (typeof window !== 'undefined') {
    (window as any).imageMonitor = imageMonitor;
}

export default ImageLoadMonitor;
