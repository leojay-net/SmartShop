'use client';

import { useState, useRef, useEffect } from 'react';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { marketplaceApi } from '@/services/api';

interface SearchSuggestion {
    query: string;
    count: number;
}

interface SearchBarProps {
    onSearch: (query: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
    const [query, setQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
    const [trendingSearches, setTrendingSearches] = useState<SearchSuggestion[]>([]);
    const [loading, setLoading] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const debounceRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        // Load trending searches when component mounts
        loadTrendingSearches();
    }, []);

    const loadTrendingSearches = async () => {
        try {
            const response = await marketplaceApi.getTrendingSearches();
            if (response.success) {
                setTrendingSearches(response.data);
            }
        } catch (error) {
            console.error('Failed to load trending searches:', error);
        }
    };

    const handleInputChange = (value: string) => {
        setQuery(value);

        // Clear previous debounce
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        // Show suggestions immediately when input is focused
        setShowSuggestions(true);

        // Debounce the search suggestions
        if (value.trim().length > 2) {
            debounceRef.current = setTimeout(() => {
                loadSearchSuggestions(value);
            }, 300);
        } else {
            setSuggestions([]);
        }
    };

    const loadSearchSuggestions = async (searchQuery: string) => {
        if (!searchQuery.trim()) return;

        setLoading(true);
        try {
            const response = await marketplaceApi.getSearchSuggestions(searchQuery);
            if (response.success) {
                setSuggestions(response.data);
            }
        } catch (error) {
            console.error('Search suggestions failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim());
            setShowSuggestions(false);
        }
    };

    const handleSuggestionClick = (suggestion: string) => {
        setQuery(suggestion);
        onSearch(suggestion);
        setShowSuggestions(false);
    };

    const clearSearch = () => {
        setQuery('');
        onSearch('');
        setShowSuggestions(false);
        setSuggestions([]);
    };

    const handleInputFocus = () => {
        setShowSuggestions(true);
    };

    return (
        <div ref={searchRef} className="relative w-full max-w-lg">
            <form onSubmit={handleSubmit} className="relative">
                <div className="relative">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => handleInputChange(e.target.value)}
                        onFocus={handleInputFocus}
                        placeholder="Search products..."
                        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 bg-white"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={clearSearch}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 hover:text-gray-600"
                        >
                            <XMarkIcon className="h-5 w-5" />
                        </button>
                    )}
                </div>
            </form>

            {/* Search Suggestions */}
            {showSuggestions && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
                    {loading ? (
                        <div className="p-4 text-center text-gray-500">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
                            <p className="mt-2 text-sm">Searching...</p>
                        </div>
                    ) : (
                        <div className="p-4">
                            {/* Search Suggestions */}
                            {suggestions.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="text-sm font-medium text-gray-900 mb-3">Search Suggestions</h4>
                                    <div className="space-y-2">
                                        {suggestions.map((suggestion, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                                                onClick={() => handleSuggestionClick(suggestion.query)}
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <MagnifyingGlassIcon className="w-4 h-4 text-gray-400" />
                                                    <span className="text-sm text-gray-900">{suggestion.query}</span>
                                                </div>
                                                <span className="text-xs text-gray-500">{suggestion.count} results</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Trending Searches */}
                            {trendingSearches.length > 0 && suggestions.length === 0 && (
                                <div>
                                    <h4 className="text-sm font-medium text-gray-900 mb-3">Trending Searches</h4>
                                    <div className="space-y-2">
                                        {trendingSearches.slice(0, 8).map((trend, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                                                onClick={() => handleSuggestionClick(trend.query)}
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded text-white text-xs flex items-center justify-center font-bold">
                                                        {index + 1}
                                                    </div>
                                                    <span className="text-sm text-gray-900">{trend.query}</span>
                                                </div>
                                                <span className="text-xs text-gray-500">{trend.count} searches</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* No suggestions message */}
                            {suggestions.length === 0 && trendingSearches.length === 0 && !loading && (
                                <div className="text-center text-gray-500 py-4">
                                    <p className="text-sm">Start typing to get search suggestions...</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
