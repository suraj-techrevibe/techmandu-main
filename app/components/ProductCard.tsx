import { Link, useFetcher, useOutletContext } from '@remix-run/react';
import { Loader2Icon } from 'lucide-react';
import placeholderImage from '~/assets/images/placeholder.png';
import filledHeartIcon from '~/assets/svgs/filledHeart.svg';
import heartIcon from '~/assets/svgs/heart.svg';
import {
  PriceRange,
  ProductsQuery,
  SearchQuery,
  SinglePrice,
} from '~/generated/graphql';
import { OutletContext } from '~/types';
import { CartIcon } from './products/CartIcon';
import PriceWithDiscount from './products/PriceWithDiscount';

export interface ProductCardProps {
  name: string;
  slug: string;
  img?: string | null;
  priceWithTax?: number | PriceRange | SinglePrice;
  productId: string;
  productVariantId: string;
  productVariant?: ProductsQuery['products']['items'][number]['variants'][number];
  discountPercentage?: number | null;
  discountPrice?: number | null;
  /** Variant stock level (`IN_STOCK` | `LOW_STOCK` | `OUT_OF_STOCK`), from product queries. */
  stock?: string;
  /** Stock availability from the search index, for cards built from search results. */
  inStock?: boolean;
  shouldShowStock?: boolean;
  shouldShowWishlistButton?: boolean;
}

const ProductCard = ({
  name,
  slug,
  img,
  priceWithTax,
  productVariantId,
  productVariant,
  discountPercentage,
  discountPrice,
  stock,
  inStock,
  shouldShowStock = true,
  shouldShowWishlistButton = true,
}: ProductCardProps) => {
  const isOutOfStock = inStock === false || stock === 'OUT_OF_STOCK';
  const isUnavailable = !productVariantId;
  const canAddToCart = !isOutOfStock && !isUnavailable;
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
  const isBeingWishListed =
    fetcher.formData?.get('productId') === productVariantId &&
    fetcher.state !== 'idle';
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

  const discountPercent = discountPercentage
    ? discountPercentage
    : productVariant?.prices[0].customFields?.discountPercentage;
  return (
    <article className="bg-white rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col h-full">
      {/* image / media */}
      <Link to={`/products/${slug}`} prefetch="intent" className="group">
        <div className="relative">
          {discountPercent ? (
            <span className="absolute top-3 left-0 z-10 inline-flex items-center px-3 py-1 rounded-r-md text-sm font-light bg-[#FDE6DF] text-[#F15A27]">
              -{discountPercent}%
            </span>
          ) : null}

          <div className="m-2 md:m-3 flex items-center justify-center aspect-[4/3] overflow-hidden rounded-lg">
            <img
              src={(img ?? placeholderImage) + '?w=680&h=520&format=webp'}
              alt={name}
              className="size-full object-cover transition-transform duration-300 hover:scale-105"
              loading="lazy"
            />
          </div>
        </div>
      </Link>

      <div className="h-[2px] bg-gradient-to-r from-primary/10 via-primary/80 to-primary/10 mx-auto w-[90%] rounded-full my-2"></div>

      {/* body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col">
        <Link to={`/products/${slug}`} prefetch="intent" className="group">
          <h3 className="text-sm sm:text-base font-medium text-gray-800 mb-2 line-clamp-2 min-h-10 md:min-h-12">
            {name}
          </h3>

          {shouldShowStock ? (
            <div className="mb-2 flex items-center gap-1.5 text-xs sm:text-sm">
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${
                  isOutOfStock ? 'bg-red-500' : 'bg-emerald-500'
                }`}
              />
              <span
                className={isOutOfStock ? 'text-red-600' : 'text-emerald-700'}
              >
                {isOutOfStock ? 'Out of stock' : 'In stock'}
              </span>
            </div>
          ) : null}

          {/* Price */}
          <div className="font-semibold text-gray-900 mb-3 text-base">
            <PriceWithDiscount
              discountPercentage={discountPercent ?? undefined}
              priceWithTax={priceWithTax}
              discountPrice={
                discountPrice
                  ? discountPrice
                  : productVariant?.prices[0].customFields?.discountPrice ??
                    undefined
              }
            />
          </div>
        </Link>

        {/* actions */}
        <div className="mt-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => canAddToCart && handleAddToCart(productVariantId)}
            disabled={isBeingAddedToCart || !canAddToCart}
            aria-label={
              canAddToCart
                ? `Add ${name} to cart`
                : isOutOfStock
                ? `${name} is out of stock`
                : `${name} is unavailable`
            }
            className={`flex-1 min-w-0 h-10 sm:h-12 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2 rounded-lg border-2 text-xs sm:text-sm font-semibold transition-colors duration-150 ${
              canAddToCart
                ? 'border-primary bg-white text-primary hover:bg-primary hover:text-white disabled:opacity-60'
                : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isBeingAddedToCart ? (
              <Loader2Icon size={16} className="animate-spin" />
            ) : canAddToCart ? (
              <>
                <CartIcon className="size-4 sm:size-5 flex-shrink-0" />
                <span className="truncate">
                  <span className="sm:hidden">Add</span>
                  <span className="hidden sm:inline">Add to cart</span>
                </span>
              </>
            ) : (
              <span className="truncate">
                {isOutOfStock ? (
                  <>
                    <span className="sm:hidden">Sold out</span>
                    <span className="hidden sm:inline">Out of stock</span>
                  </>
                ) : (
                  'Unavailable'
                )}
              </span>
            )}
          </button>

          {shouldShowWishlistButton ? (
            <button
              type="button"
              onClick={() =>
                handleWishList(
                  productVariantId,
                  productVariant?.isInWishlist || false,
                )
              } // TODO : make this isFavourate dynamic when extended by backend
              className="size-10 sm:size-12 flex-shrink-0 rounded-lg bg-red-50 border border-gray-100 flex items-center justify-center hover:shadow-sm transition"
              aria-label={
                productVariant?.isInWishlist
                  ? 'Remove from wishlist'
                  : 'Add to wishlist'
              }
            >
              {productVariant?.isInWishlist ? (
                <img src={filledHeartIcon} alt="" className="w-full h-full" />
              ) : isBeingWishListed ? (
                <Loader2Icon size={16} className="animate-spin" />
              ) : (
                <img src={heartIcon} alt="" className="w-5 h-5" />
              )}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
