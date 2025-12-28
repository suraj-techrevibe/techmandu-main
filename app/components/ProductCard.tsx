import { Link, useFetcher, useOutletContext } from '@remix-run/react';
import { Loader2Icon } from 'lucide-react';
import {
  HighestSellingProductsQuery,
  PriceRange,
  Product,
  SinglePrice,
} from '~/generated/graphql';
import { OutletContext } from '~/types';
import { DynamicPrice } from './products/DynamicPrice';
import placeholderImage from '~/assets/images/placeholder.png';
import heartIcon from '~/assets/svgs/heart.svg';
import filledHeartIcon from '~/assets/svgs/filledHeart.svg';

export interface ProductCardProps {
  name: string;
  slug: string;
  img?: string | null;
  priceWithTax?: number | PriceRange | SinglePrice;
  productId: string;
  productVariantId: string;
  productVariant?:
    | Product['variants'][0]
    | NonNullable<
        HighestSellingProductsQuery['highestSellingProduct']
      >['items'][0]['variants'][0];
  stock?: string;
}

const ProductCard = ({
  name,
  slug,
  img,
  priceWithTax,
  productVariantId,
  productVariant,
  stock,
}: ProductCardProps) => {
  const { activeOrderFetcher } = useOutletContext<OutletContext>();
  const isBeingAddedToCart =
    activeOrderFetcher.formData?.get('variantId') === productVariantId &&
    activeOrderFetcher.state !== 'idle';

  const handleAddToCart = (variantId: string) => {
    activeOrderFetcher.submit(
      {
        action: 'addItemToOrder',
        variantId: variantId,
      },
      {
        method: 'post',
        action: '/api/active-order',
      },
    );
  };

  const fetcher = useFetcher();
  const handleWishList = (varientId: string, isFavourite: boolean) => {
    fetcher.submit(
      {
        productId: varientId,
        isFavourite: isFavourite ? 'true' : 'false',
      },
      {
        method: 'post',
        action: '/api/wishlist',
      },
    );
  };

  const discountPercent =
    productVariant?.prices[0].customFields?.discountPercentage;

  return (
    <article className="bg-white rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col h-full">
      {/* image / media */}
      <Link to={`/products/${slug}`} prefetch="intent" className="group">
        <div className="relative">
          {discountPercent ? (
            <span className="absolute top-3 left-0 z-10 inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-red-50 text-red-700">
              -{discountPercent}%
            </span>
          ) : null}

          <div className="bg-gray-50 flex items-center justify-center aspect-[4/3] overflow-hidden">
            <img
              src={(img ?? placeholderImage) + '?w=680&h=520&format=webp'}
              alt={name}
              className="max-w-[80%] max-h-[80%] object-contain transition-transform duration-300 hover:scale-105"
              loading="lazy"
            />
          </div>
        </div>
      </Link>

      {/* body */}
      <div className="p-4 flex-1 flex flex-col">
        <Link to={`/products/${slug}`} prefetch="intent" className="group">
          <h3 className="text-sm sm:text-base font-medium text-gray-800 mb-2 line-clamp-2">
            {name}
          </h3>

          <div className="mb-2">
            {stock === 'OUT_OF_STOCK' ? (
              <span className="text-sm text-gray-500">N/A</span>
            ) : (
              <span className="text-sm text-primary2">In Stock</span>
            )}
          </div>

          {/* Price */}
          <div className="text-xs sm:text-base md:text-lg font-bold text-gray-900 mb-3">
            {productVariant?.prices?.[0].discountPrice ? (
              <div className="flex items-end gap-2 font-semibold text-xs sm:text-base md:text-lg">
                <DynamicPrice
                  priceWithTax={productVariant?.prices?.[0]?.discountPrice}
                />
                <span className="text-xs sm:text-base md:text-lg font-normal text-gray-600 line-through">
                  <DynamicPrice priceWithTax={priceWithTax} />
                </span>
              </div>
            ) : (
              <DynamicPrice priceWithTax={priceWithTax} />
            )}
          </div>
        </Link>

        {/* actions */}
        <div className="mt-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              productVariantId && handleAddToCart(productVariantId)
            }
            disabled={
              isBeingAddedToCart ||
              stock === 'OUT_OF_STOCK' ||
              !productVariantId
            }
            className={`flex-1 flex items-center justify-center gap-3 py-3 md:px-4 rounded-lg text-xs md:text-sm font-medium transition-all duration-150
              ${
                stock === 'OUT_OF_STOCK' || !productVariantId
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-primary border border-primary hover:shadow-sm'
              }
              disabled:opacity-60 disabled:cursor-not-allowed`}
            aria-disabled={
              isBeingAddedToCart ||
              stock === 'OUT_OF_STOCK' ||
              !productVariantId
            }
          >
            {isBeingAddedToCart ? (
              <Loader2Icon size={16} className="animate-spin" />
            ) : (
              <>
                <span>
                  {stock === 'OUT_OF_STOCK'
                    ? 'Out of stock'
                    : !productVariantId
                    ? 'Unavailable'
                    : 'Add to cart'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              handleWishList(
                productVariantId,
                productVariant?.isInWishlist || false,
              )
            } // TODO : make this isFavourate dynamic when extended by backend
            className="w-12 h-12 rounded-lg bg-white border border-gray-100 flex items-center justify-center hover:shadow-sm transition"
            aria-label="Add to wishlist"
          >
            {productVariant?.isInWishlist ? (
              <img
                src={filledHeartIcon}
                alt="wishlist"
                className="w-full h-full"
              />
            ) : (
              <img src={heartIcon} alt="wishlist" className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
