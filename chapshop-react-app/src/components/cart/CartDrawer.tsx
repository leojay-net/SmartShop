'use client';

import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, ShoppingBagIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline';
import { useCartStore } from '@/store/cartStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function CartDrawer() {
    const {
        items,
        isOpen,
        removeItem,
        updateQuantity,
        clearCart,
        getTotalItems,
        getTotalPrice,
        setCartOpen
    } = useCartStore();

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    };

    const handleCheckout = () => {
        if (items.length === 0) {
            return;
        }
        setCartOpen(false);
        window.location.href = '/checkout';
    };

    return (
        <Transition.Root show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={setCartOpen}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-in-out duration-500"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in-out duration-500"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-hidden">
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                            <Transition.Child
                                as={Fragment}
                                enter="transform transition ease-in-out duration-500 sm:duration-700"
                                enterFrom="translate-x-full"
                                enterTo="translate-x-0"
                                leave="transform transition ease-in-out duration-500 sm:duration-700"
                                leaveFrom="translate-x-0"
                                leaveTo="translate-x-full"
                            >
                                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                                    <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-xl">
                                        {/* Header */}
                                        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                                            <div className="flex items-start justify-between">
                                                <Dialog.Title className="text-lg font-medium text-gray-900">
                                                    Shopping Cart ({getTotalItems()})
                                                </Dialog.Title>
                                                <div className="ml-3 flex h-7 items-center">
                                                    <button
                                                        type="button"
                                                        className="-m-2 p-2 text-gray-400 hover:text-gray-500"
                                                        onClick={() => setCartOpen(false)}
                                                    >
                                                        <span className="sr-only">Close panel</span>
                                                        <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Cart Items */}
                                            <div className="mt-8">
                                                {items.length === 0 ? (
                                                    <div className="text-center py-12">
                                                        <ShoppingBagIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                                        <p className="text-gray-500">Your cart is empty</p>
                                                        <button
                                                            onClick={() => {
                                                                setCartOpen(false);
                                                                window.location.href = '/chat';
                                                            }}
                                                            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                                                        >
                                                            Start Shopping
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flow-root">
                                                        <ul role="list" className="-my-6 divide-y divide-gray-200">
                                                            <AnimatePresence>
                                                                {items.map((item) => (
                                                                    <motion.li
                                                                        key={item.id}
                                                                        initial={{ opacity: 0, y: 20 }}
                                                                        animate={{ opacity: 1, y: 0 }}
                                                                        exit={{ opacity: 0, x: 100 }}
                                                                        transition={{ duration: 0.3 }}
                                                                        className="flex py-6"
                                                                    >
                                                                        <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                                                                            <img
                                                                                src={item.image || '/placeholder-product.jpg'}
                                                                                alt={item.name}
                                                                                className="h-full w-full object-cover object-center"
                                                                                onError={(e) => {
                                                                                    e.currentTarget.src = '/placeholder-product.jpg';
                                                                                }}
                                                                            />
                                                                        </div>

                                                                        <div className="ml-4 flex flex-1 flex-col">
                                                                            <div>
                                                                                <div className="flex justify-between text-base font-medium text-gray-900">
                                                                                    <h3 className="line-clamp-2">{item.name}</h3>
                                                                                    <p className="ml-4">{item.price}</p>
                                                                                </div>
                                                                                <p className="mt-1 text-sm text-gray-500">From Unknown Store</p>
                                                                                {item.rating && (
                                                                                    <div className="flex items-center mt-1">
                                                                                        <span className="text-yellow-400 text-sm">★</span>
                                                                                        <span className="text-sm text-gray-600 ml-1">{item.rating}</span>
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                            <div className="flex flex-1 items-end justify-between text-sm">
                                                                                <div className="flex items-center space-x-2">
                                                                                    <button
                                                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                                                        className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                                                                                    >
                                                                                        <MinusIcon className="h-4 w-4 text-gray-600" />
                                                                                    </button>
                                                                                    <span className="text-gray-500">Qty {item.quantity}</span>
                                                                                    <button
                                                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                                                        className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                                                                                    >
                                                                                        <PlusIcon className="h-4 w-4 text-gray-600" />
                                                                                    </button>
                                                                                </div>

                                                                                <div className="flex">
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => removeItem(item.id)}
                                                                                        className="font-medium text-red-600 hover:text-red-500"
                                                                                    >
                                                                                        Remove
                                                                                    </button>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </motion.li>
                                                                ))}
                                                            </AnimatePresence>
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Footer */}
                                        {items.length > 0 && (
                                            <div className="border-t border-gray-200 px-4 py-6 sm:px-6">
                                                <div className="flex justify-between text-base font-medium text-gray-900">
                                                    <p>Subtotal</p>
                                                    <p>{formatPrice(getTotalPrice())}</p>
                                                </div>
                                                <p className="mt-0.5 text-sm text-gray-500">
                                                    Shipping and taxes calculated at checkout.
                                                </p>
                                                <div className="mt-6 space-y-3">
                                                    <button
                                                        onClick={handleCheckout}
                                                        className="w-full flex justify-center items-center rounded-md border border-transparent bg-blue-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-blue-700 transition-colors duration-200"
                                                    >
                                                        Checkout
                                                    </button>
                                                    <button
                                                        onClick={() => setCartOpen(false)}
                                                        className="w-full flex justify-center items-center rounded-md border border-gray-300 bg-white px-6 py-3 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors duration-200"
                                                    >
                                                        Continue Shopping
                                                    </button>
                                                    {items.length > 1 && (
                                                        <button
                                                            onClick={clearCart}
                                                            className="w-full text-center text-sm text-red-600 hover:text-red-500"
                                                        >
                                                            Clear Cart
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    );
}
