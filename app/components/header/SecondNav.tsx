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
        <header className="hidden lg:block bg-white border-b border-gray-200">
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
                </div>
            </div>
        </header>
    )
}

export default SecondNav