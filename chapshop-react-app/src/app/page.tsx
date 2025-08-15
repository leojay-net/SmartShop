'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Navigation from '@/components/layout/Navigation';
import ProductCard from '@/components/marketplace/ProductCard';
import SearchBar from '@/components/marketplace/SearchBar';
import { marketplaceApi } from '@/services/api';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import { ShoppingBagIcon, SparklesIcon, ShieldCheckIcon, TruckIcon } from '@heroicons/react/24/outline';

// External Product interface for API responses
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

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<ExternalProduct[]>([]);
  const [defaultProducts, setDefaultProducts] = useState<ExternalProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      console.log('Starting to load products...');
      const [featuredResponse, defaultResponse] = await Promise.all([
        marketplaceApi.getExternalFeaturedProducts(),
        marketplaceApi.getDefaultProducts()
      ]);

      console.log('Featured products response:', featuredResponse);
      console.log('Default products response:', defaultResponse);

      if (featuredResponse.success) {
        const featuredData = featuredResponse.data.slice(0, 8);
        console.log('Setting featured products:', featuredData);
        setFeaturedProducts(featuredData); // Show 8 featured products
      } else {
        console.error('Featured products request failed:', featuredResponse.message);
      }

      if (defaultResponse.success) {
        const defaultData = defaultResponse.data.slice(0, 12);
        console.log('Setting default products:', defaultData);
        setDefaultProducts(defaultData); // Show 12 default products
      } else {
        console.error('Default products request failed:', defaultResponse.message);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    // Redirect to marketplace with search query
    window.location.href = `/marketplace?search=${encodeURIComponent(query)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation variant="home" />

      {/* Hero Section with Search */}
      <section className="bg-white text-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <motion.h1
              className="text-4xl md:text-6xl font-bold mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              Welcome to <span className="text-blue-600">SmartShop</span>
            </motion.h1>
            <motion.p
              className="text-xl md:text-2xl mb-8 text-gray-600 max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Discover amazing products from Amazon, AliExpress, and Jumia – all in one place.
            </motion.p>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <SparklesIcon className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered Search</h3>
              <p className="text-gray-600">Smart recommendations tailored to your needs</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBagIcon className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Multiple Stores</h3>
              <p className="text-gray-600">Compare prices across Amazon, AliExpress & Jumia</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheckIcon className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Secure Checkout</h3>
              <p className="text-gray-600">Wallet-based authentication for secure transactions</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TruckIcon className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Fast Delivery</h3>
              <p className="text-gray-600">Quick shipping from trusted marketplace partners</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Featured Products</h2>
            <p className="text-xl text-gray-600">Handpicked deals from top marketplaces</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <LoadingSkeleton key={i} />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} featured={true} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 text-lg">No featured products available at the moment.</p>
              <p className="text-gray-400 text-sm mt-2">Check console for debugging info.</p>
            </div>
          )}

          <div className="text-center mt-8">
            <Link
              href="/marketplace"
              className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Popular Products</h2>
            <p className="text-xl text-gray-600">Trending items from our marketplace partners</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(12)].map((_, i) => (
                <LoadingSkeleton key={i} />
              ))}
            </div>
          ) : defaultProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {defaultProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 text-lg">No popular products available at the moment.</p>
              <p className="text-gray-400 text-sm mt-2">Check console for debugging info.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Start Shopping?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of users who are shopping smarter with AI assistance
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/login"
              className="inline-block bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Connect Wallet & Shop
            </Link>
            <Link
              href="/marketplace"
              className="inline-block border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Browse All Products
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center mb-4">
                <img
                  src="/Chatshop Icon/3d-render-talk-chat-bubbles-comment-app-icon 3.png"
                  alt="ChatShop Icon"
                  className="w-8 h-8 mr-3"
                />
                <span className="text-xl font-bold">SmartShop</span>
              </div>
              <p className="text-gray-300 mb-4 max-w-md">
                Your AI-powered shopping companion. Discover, compare, and purchase products from multiple marketplaces with ease.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link href="/marketplace" className="text-gray-300 hover:text-white">Marketplace</Link></li>
                <li><Link href="/categories" className="text-gray-300 hover:text-white">Categories</Link></li>
                <li><Link href="/contact" className="text-gray-300 hover:text-white">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2">
                <li><a href="mailto:support@smartshop.ai" className="text-gray-300 hover:text-white">Help Center</a></li>
                <li><a href="/privacy" className="text-gray-300 hover:text-white">Privacy Policy</a></li>
                <li><a href="/terms" className="text-gray-300 hover:text-white">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center">
            <p className="text-gray-300">
              © 2024 SmartShop. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
