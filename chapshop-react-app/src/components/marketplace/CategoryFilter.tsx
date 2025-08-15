'use client';

import { Category } from '@/types';

interface CategoryFilterProps {
    categories: Category[];
    selectedCategory: string;
    onCategoryChange: (categorySlug: string) => void;
}

export default function CategoryFilter({
    categories,
    selectedCategory,
    onCategoryChange
}: CategoryFilterProps) {
    return (
        <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Categories</h3>
            <div className="space-y-2">
                <button
                    onClick={() => onCategoryChange('')}
                    className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${selectedCategory === ''
                            ? 'bg-blue-100 text-blue-700 font-medium'
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                >
                    All Categories
                </button>

                {categories.map((category) => (
                    <button
                        key={category.id}
                        onClick={() => onCategoryChange(category.slug)}
                        className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${selectedCategory === category.slug
                                ? 'bg-blue-100 text-blue-700 font-medium'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        {category.name}
                    </button>
                ))}
            </div>
        </div>
    );
}
