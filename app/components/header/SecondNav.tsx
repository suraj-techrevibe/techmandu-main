import { Link } from '@remix-run/react';
import React, { useState } from 'react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { useRootLoader } from '~/utils/use-root-loader';
import { CollectionDropdown } from './CollectionDropdown';

const SecondNav = () => {
    const data = useRootLoader();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Show first 8 collections in navbar
    const visibleCollections = data.collections.slice(0, 8);

    return (
        <header className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-14">
                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center space-x-1 flex-1">
                        <CollectionDropdown collections={data.collections} />

                        <div className="flex items-center space-x-1 ml-4">
                            {visibleCollections.map((collection) => (
                                <Link
                                    key={collection.id}
                                    to={`/collections/${collection.slug}`}
                                    className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-primary hover:bg-gray-50 rounded-md transition-colors whitespace-nowrap"
                                >
                                    {collection.name}
                                </Link>
                            ))}
                        </div>
                    </nav>

                    {/* Mobile Menu  */}
                    <div className="md:hidden flex items-center justify-end w-full">
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="p-2 rounded-md text-gray-600 hover:text-gray-900"
                        >
                            {isMobileMenuOpen ? (
                                <XMarkIcon className="h-6 w-6" />
                            ) : (
                                <Bars3Icon className="h-6 w-6" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Navigation Menu */}
                {isMobileMenuOpen && (
                    <div className="md:hidden border-t border-gray-200 py-4">
                        <nav className="flex flex-col space-y-1">
                            {data.collections.map((collection) => (
                                <Link
                                    key={collection.id}
                                    to={`/collections/${collection.slug}`}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-primary hover:bg-gray-50 rounded-md transition-colors"
                                >
                                    {collection.name}
                                </Link>
                            ))}
                        </nav>
                    </div>
                )}
            </div>
        </header>
    )
}

export default SecondNav