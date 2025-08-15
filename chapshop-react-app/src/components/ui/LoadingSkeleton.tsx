'use client';

export default function LoadingSkeleton() {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Skeleton */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
                        <div>
                            <div className="h-8 bg-gray-200 rounded w-64 mb-2 animate-pulse"></div>
                            <div className="h-4 bg-gray-200 rounded w-96 animate-pulse"></div>
                        </div>
                        <div className="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
                            <div className="h-10 bg-gray-200 rounded-lg w-80 animate-pulse"></div>
                            <div className="flex space-x-2">
                                <div className="h-10 w-10 bg-gray-200 rounded-lg animate-pulse"></div>
                                <div className="h-10 w-10 bg-gray-200 rounded-lg animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Featured Products Skeleton */}
            <div className="bg-white py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="h-8 bg-gray-200 rounded w-48 mb-6 animate-pulse"></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                                <div className="aspect-square bg-gray-200 animate-pulse"></div>
                                <div className="p-4">
                                    <div className="h-6 bg-gray-200 rounded mb-2 animate-pulse"></div>
                                    <div className="h-4 bg-gray-200 rounded mb-4 w-3/4 animate-pulse"></div>
                                    <div className="flex items-center justify-between">
                                        <div className="h-8 bg-gray-200 rounded w-20 animate-pulse"></div>
                                        <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content Skeleton */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="lg:grid lg:grid-cols-4 lg:gap-8">
                    {/* Sidebar Skeleton */}
                    <div className="hidden lg:block">
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="h-6 bg-gray-200 rounded w-24 mb-4 animate-pulse"></div>
                            <div className="space-y-2">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="h-8 bg-gray-200 rounded animate-pulse"></div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Products Grid Skeleton */}
                    <div className="lg:col-span-3">
                        <div className="bg-white rounded-lg shadow">
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
                                    <div className="h-8 bg-gray-200 rounded w-20 animate-pulse"></div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[...Array(9)].map((_, i) => (
                                        <div key={i} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                                            <div className="aspect-square bg-gray-200 animate-pulse"></div>
                                            <div className="p-4">
                                                <div className="h-6 bg-gray-200 rounded mb-2 animate-pulse"></div>
                                                <div className="h-4 bg-gray-200 rounded mb-4 w-3/4 animate-pulse"></div>
                                                <div className="flex items-center justify-between">
                                                    <div className="h-8 bg-gray-200 rounded w-20 animate-pulse"></div>
                                                    <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
