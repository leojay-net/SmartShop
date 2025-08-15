import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/hooks/useAuth';
import { SignupCredentials } from '@/types';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import Image from 'next/image';

interface SignupFormData extends SignupCredentials {
    firstName: string;
    lastName: string;
}

interface SignupFormProps {
    variant?: 'modal' | 'page';
}

const SignupForm: React.FC<SignupFormProps> = ({ variant = 'page' }) => {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [currentStep, setCurrentStep] = useState<'name' | 'email' | 'password'>('name');
    const [mounted, setMounted] = useState(false);
    const { signup, isLoading } = useAuth();

    // Prevent hydration mismatch by only rendering on client
    useEffect(() => {
        setMounted(true);
    }, []);

    const {
        register,
        handleSubmit,
        watch,
        trigger,
        formState: { errors },
    } = useForm<SignupFormData>({
        mode: 'onChange',
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            confirmPassword: ''
        }
    });

    const firstName = watch('firstName');
    const lastName = watch('lastName');
    const email = watch('email');
    const password = watch('password');

    const handleNameContinue = async () => {
        console.log('handleNameContinue called', { firstName, lastName });
        
        // Force trigger validation
        const isValid = await trigger(['firstName', 'lastName']);
        console.log('Name validation result:', isValid);
        console.log('Current form errors:', errors);
        
        // Get current form values
        const currentValues = watch(['firstName', 'lastName']);
        console.log('Current watched values:', currentValues);
        
        if (isValid && firstName?.trim() && lastName?.trim()) {
            console.log('Proceeding to email step');
            setCurrentStep('email');
        } else {
            console.log('Name validation failed or fields empty', {
                isValid,
                firstName: firstName?.trim(),
                lastName: lastName?.trim(),
                errors
            });
        }
    };

    const handleEmailContinue = async () => {
        console.log('handleEmailContinue called', { email });
        const isValid = await trigger(['email']);
        console.log('Email validation result:', isValid);
        if (isValid && email?.trim() && email.includes('@')) {
            console.log('Proceeding to password step');
            setCurrentStep('password');
        } else {
            console.log('Email validation failed or field empty', { isValid, email });
        }
    };

    const handleEditName = () => {
        setCurrentStep('name');
    };

    const handleEditEmail = () => {
        setCurrentStep('email');
    };

    const onSubmit = async (data: SignupFormData) => {
        console.log('SignupForm onSubmit called with data:', data);
        try {
            await signup(data);
        } catch (error) {
            console.error('Signup error in form:', error);
        }
    };

    const containerClass = variant === 'modal'
        ? 'max-w-md mx-auto'
        : 'min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8';

    // Prevent hydration mismatch - don't render until mounted
    if (!mounted) {
        return (
            <div className={containerClass}>
                <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
                    <div className="text-center">
                        <div className="flex items-center justify-center space-x-3 mb-6">
                            <div className="relative w-12 h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                            <span className="text-xl font-bold text-gray-900">ChatShop</span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">Create an account</h2>
                    </div>
                    <div className="space-y-4">
                        <div className="h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                        <div className="h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                        <div className="h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={containerClass}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg"
            >
                {/* Logo */}
                <div className="text-center">
                    <div className="flex items-center justify-center space-x-3 mb-6">
                        <div className="relative w-12 h-12">
                            <Image
                                src="/Chatshop Icon/3d-render-talk-chat-bubbles-comment-app-icon 3.png"
                                alt="ChatShop Logo"
                                fill
                                className="object-contain"
                            />
                        </div>
                        <span className="text-xl font-bold text-gray-900">ChatShop</span>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Create an account</h2>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {currentStep === 'name' ? (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="firstName" className="sr-only">
                                        First Name
                                    </label>
                                    <input
                                        {...register('firstName', {
                                            required: 'First name is required',
                                            minLength: {
                                                value: 2,
                                                message: 'First name must be at least 2 characters',
                                            },
                                        })}
                                        type="text"
                                        placeholder="First Name*"
                                        className="relative block w-full px-3 py-3 border border-gray-300 rounded-lg placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                                    {errors.firstName && (
                                        <p className="mt-2 text-sm text-red-600">{errors.firstName.message}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="lastName" className="sr-only">
                                        Last Name
                                    </label>
                                    <input
                                        {...register('lastName', {
                                            required: 'Last name is required',
                                            minLength: {
                                                value: 2,
                                                message: 'Last name must be at least 2 characters',
                                            },
                                        })}
                                        type="text"
                                        placeholder="Last Name*"
                                        className="relative block w-full px-3 py-3 border border-gray-300 rounded-lg placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                                    {errors.lastName && (
                                        <p className="mt-2 text-sm text-red-600">{errors.lastName.message}</p>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleNameContinue}
                                    disabled={!firstName?.trim() || !lastName?.trim() || !!errors.firstName || !!errors.lastName}
                                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200"
                                >
                                    Continue
                                </button>
                            </div>
                        </motion.div>
                    ) : currentStep === 'email' ? (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="space-y-4">
                                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                                    <span className="flex-1 text-gray-700">{firstName} {lastName}</span>
                                    <button
                                        type="button"
                                        onClick={handleEditName}
                                        className="text-blue-600 hover:text-blue-700 text-sm"
                                    >
                                        Edit
                                    </button>
                                </div>

                                <div>
                                    <label htmlFor="email" className="sr-only">
                                        Email address
                                    </label>
                                    <input
                                        {...register('email', {
                                            required: 'Email is required',
                                            pattern: {
                                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                                message: 'Invalid email address',
                                            },
                                        })}
                                        type="email"
                                        placeholder="Email Address*"
                                        className="relative block w-full px-3 py-3 border border-gray-300 rounded-lg placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                                    {errors.email && (
                                        <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleEmailContinue}
                                    disabled={!email?.trim() || !!errors.email}
                                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200"
                                >
                                    Continue
                                </button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="space-y-4">
                                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                                    <span className="flex-1 text-gray-700">{firstName} {lastName}</span>
                                    <button
                                        type="button"
                                        onClick={handleEditName}
                                        className="text-blue-600 hover:text-blue-700 text-sm"
                                    >
                                        Edit
                                    </button>
                                </div>

                                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                                    <span className="flex-1 text-gray-700">{email}</span>
                                    <button
                                        type="button"
                                        onClick={handleEditEmail}
                                        className="text-blue-600 hover:text-blue-700 text-sm"
                                    >
                                        Edit
                                    </button>
                                </div>

                                <div className="relative">
                                    <label htmlFor="password" className="sr-only">
                                        Password
                                    </label>
                                    <input
                                        {...register('password', {
                                            required: 'Password is required',
                                            minLength: {
                                                value: 8,
                                                message: 'Password must be at least 8 characters',
                                            },
                                            pattern: {
                                                value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                                                message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
                                            },
                                        })}
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Enter New Password"
                                        className="relative block w-full px-3 py-3 pr-10 border border-gray-300 rounded-lg placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    >
                                        {showPassword ? (
                                            <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                                        ) : (
                                            <EyeIcon className="h-5 w-5 text-gray-400" />
                                        )}
                                    </button>
                                    {errors.password && (
                                        <p className="mt-2 text-sm text-red-600">{errors.password.message}</p>
                                    )}
                                </div>

                                <div className="relative">
                                    <label htmlFor="confirmPassword" className="sr-only">
                                        Confirm Password
                                    </label>
                                    <input
                                        {...register('confirmPassword', {
                                            required: 'Please confirm your password',
                                            validate: (value) =>
                                                value === password || 'Passwords do not match',
                                        })}
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        placeholder="Confirm Password"
                                        className="relative block w-full px-3 py-3 pr-10 border border-gray-300 rounded-lg placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                                        ) : (
                                            <EyeIcon className="h-5 w-5 text-gray-400" />
                                        )}
                                    </button>
                                    {errors.confirmPassword && (
                                        <p className="mt-2 text-sm text-red-600">{errors.confirmPassword.message}</p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200"
                                >
                                    {isLoading ? (
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        'Create Account'
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    )}
                </form>

                <div className="text-center">
                    <p className="text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
                            Login
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default SignupForm;
