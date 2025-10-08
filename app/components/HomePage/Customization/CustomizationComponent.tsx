import { Link } from '@remix-run/react';
import React from 'react'
import customDesktop from '~/assets/images/customDesktop.png';
import { Test_HighestSellingProductsInfoQuery } from '~/generated/graphql';

interface Props {
  products: Test_HighestSellingProductsInfoQuery['products']
}

const CustomizationComponent = ({ products }: Props) => {
  const customProducts = products.items.slice(0, 2);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      {/* Header */}
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary2 mb-8 sm:mb-12 text-center lg:text-left">
        Light On The Wallet, Heavy On Customization
      </h1>

      {/* Products Grid */}
      <div className="space-y-12 lg:space-y-16">
        {customProducts.map((product, index) => (
          <div
            key={product.id}
            className={`flex flex-col gap-8 lg:gap-12 ${index % 2 === 0
              ? 'lg:flex-row'
              : 'lg:flex-row-reverse'
              }`}
          >
            {/* Product Image */}
            <div className="w-full lg:w-1/2 flex justify-center">
              <div className="rounded-lg p-6 sm:p-8 lg:p-12 w-full max-w-md lg:max-w-lg">
                <img
                  src={product.featuredAsset?.preview || customDesktop}
                  alt={product.name}
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>

            {/* Product Details */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center">
              <div className="text-gray-400 text-sm sm:text-base mb-2 font-medium">
                Custom Desktop
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-6">
                {product.name}
              </h2>

              {/* Product Info List */}
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-gray-700 text-sm sm:text-base leading-relaxed">
                    Product ID: {product.id}
                  </span>
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-gray-700 text-sm sm:text-base leading-relaxed">
                    Available Variants: {product.variants.length}
                  </span>
                </li>
                {product.variants.slice(0, 3).map((variant, variantIndex) => (
                  <li key={variant.id} className="flex items-start">
                    <span className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span className="text-gray-700 text-sm sm:text-base leading-relaxed">
                      Price: {variant.currencyCode} {(variant.price / 100).toFixed(2)} - Stock: {variant.stockLevel}
                    </span>
                  </li>
                ))}
                {product.variants.length > 3 && (
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span className="text-gray-700 text-sm sm:text-base leading-relaxed">
                      +{product.variants.length - 3} more variants available
                    </span>
                  </li>
                )}
              </ul>

              {/* View Product Button */}
              <Link
                to={`/products/${product.slug}`}
                className="bg-primary hover:bg-blue-900 text-white px-6 py-3 rounded-lg font-medium transition-colors w-fit"
              >
                View Product
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CustomizationComponent