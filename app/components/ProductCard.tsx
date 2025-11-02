import { Link, useOutletContext } from '@remix-run/react';
import { Loader2Icon } from 'lucide-react';
import { OutletContext } from '~/types';
import { Price } from './products/Price';
import { CurrencyCode } from '~/generated/graphql';

export interface ProductCardProps {
    name: string;
    slug: string;
    img?: string | null;
    currency?: string | null;
    priceWithTax?: any;
    productId: string;
    customPrices?: {
        audPrice?: number | null;
        nprPrice?: number | null;
        usdPrice?: number | null;
    } | null;
    productVariantId: string;
    stock?: string;
}

const ProductCard = ({
    name,
    slug,
    img,
    currency,
    priceWithTax,
    productId,
    customPrices,
    productVariantId,
    stock
}: ProductCardProps) => {
    // const fetcher = useFetcher();
    const { activeOrderFetcher } = useOutletContext<OutletContext>();
    const isBeingAddedToCart = activeOrderFetcher.formData?.get('variantId') === productVariantId && activeOrderFetcher.state !== 'idle';

    return (
        <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden w-full border border-gray-100 h-full flex flex-col">
            <activeOrderFetcher.Form
                method="post"
                action="/api/active-order"
                className="h-full flex flex-col"
            >
                <input type="hidden" name="variantId" value={productVariantId} />
                <input type="hidden" name="action" value="addItemToOrder" />

                {/* Product Image */}
                <div className="relative bg-gray-50 aspect-square overflow-hidden">
                    {img ? (
                        <img
                            src={img + '?w=340&h=340&format=webp'}
                            alt={name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                    ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-400 text-xs sm:text-sm">No Image</span>
                        </div>
                    )}
                </div>

                {/* Product Details */}
                <div className="p-3 sm:p-4 flex-1 flex flex-col">
                    <Link
                        to={`/products/${slug}`}
                        prefetch="intent"
                        className="block hover:text-primary transition-colors"
                    >
                        <h3 className="text-xs sm:text-sm md:text-base font-medium text-gray-800 mb-2 line-clamp-2 leading-tight min-h-[2.5rem] sm:min-h-[3rem]">
                            {name}
                        </h3>
                    </Link>

                    {/* Price */}
                    <div className="text-sm sm:text-base md:text-lg font-bold text-gray-900 mb-3">
                        <Price
                            currencyCode={
                                currency === CurrencyCode.Aud
                                    ? CurrencyCode.Aud
                                    : currency === CurrencyCode.Usd
                                        ? CurrencyCode.Usd
                                        : CurrencyCode.Npr}
                            priceWithTax={priceWithTax}
                            customPrices={customPrices}
                        />
                        {/* <Price
                            currencyCode={
                                currency === CurrencyCode.Aud
                                    ? CurrencyCode.Aud
                                    : currency === CurrencyCode.Usd
                                        ? CurrencyCode.Usd
                                        : CurrencyCode.Npr}
                            priceWithTax={priceWithTax}
                        /> */}
                    </div>

                    {/* Add to Cart Button - Always at bottom */}
                    <div className="mt-auto">
                        <button
                            type="submit"
                            className={`w-full text-xs sm:text-sm font-medium py-2 px-3 rounded-md transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${stock === 'OUT_OF_STOCK'
                                ? 'bg-gray-200 text-gray-500'
                                : 'bg-primary hover:bg-primary-dark text-white hover:shadow-md'
                                }`}
                            disabled={isBeingAddedToCart || stock === 'OUT_OF_STOCK'}
                        >
                            {stock === 'OUT_OF_STOCK' ? (
                                'Out of Stock'
                            ) : (
                                <>
                                    <span className="text-base sm:text-lg">+</span>
                                    Add to Cart
                                    {isBeingAddedToCart && (
                                        <Loader2Icon size={14} className="animate-spin" />
                                    )}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </activeOrderFetcher.Form>
        </div>
    );
};

export default ProductCard;