import { useState } from 'react';
import { useFetcher, useNavigate, useOutletContext } from 'react-router';
import { ProductCard, type CardProduct } from '~/components/ds';
import type { ProductsQuery, SearchQuery } from '~/generated/graphql';
import type { OutletContext } from '~/types';
import { useRootLoader } from '~/utils/use-root-loader';
import { pickPurchasableVariant } from '~/utils/stock';

type ListProduct = ProductsQuery['products']['items'][number];
type SearchProduct = SearchQuery['search']['items'][number];

export type StoreCard = CardProduct & { variantId?: string; inWishlist?: boolean };

/** Final price after the store's discount (an amount off, or a percentage). */
export function applyDiscount(base: number, off?: number | null, pct?: number | null) {
  if (off) return Math.max(0, base - off);
  if (pct) return Math.round(base * (1 - pct / 100));
  return base;
}

/** A price with a percentage promotion taken off (rounded like Vendure does). */
export function promotedPrice(price: number, percent?: number) {
  return percent ? Math.round(price * (1 - percent / 100)) : price;
}

/**
 * The card with any promotion every shopper gets shown up front: the
 * promotion price, the old price struck through, and the percentage off.
 */
export function usePromotedCard<T extends StoreCard>(card: T): T {
  const promo = useRootLoader().promoted?.[card.variantId ?? ''];
  if (!promo) return card;
  const price = promotedPrice(card.price, promo.percent);
  const was = card.compareAt ?? card.price;
  return { ...card, price, compareAt: was, badge: { tone: 'sale', label: `${Math.round((1 - price / was) * 100)}% off` } };
}

const image = (url?: string | null) => (url ? [`${url}?preset=medium&format=webp`] : []);

/** A `products` query item (home shelves) as card props. */
export function fromListProduct(p: ListProduct): StoreCard {
  const v = pickPurchasableVariant(p.variants);
  const base = v?.priceWithTax ?? 0;
  const custom = v?.prices?.[0]?.customFields;
  const price = applyDiscount(base, custom?.discountPrice, custom?.discountPercentage);
  return {
    name: p.name,
    images: image(p.featuredAsset?.preview),
    price,
    compareAt: price < base ? base : undefined,
    currency: v?.currencyCode,
    stock: v?.stockLevel === 'OUT_OF_STOCK' ? 0 : undefined,
    badge: price < base ? { tone: 'sale', label: 'Sale' } : undefined,
    href: `/products/${p.slug}`,
    variantId: v?.id,
    inWishlist: !!v?.isInWishlist,
  };
}

/** A `search` result (deals shelf) as card props. */
export function fromSearchProduct(p: SearchProduct): StoreCard {
  const pw = p.priceWithTax;
  const base = pw.__typename === 'SinglePrice' ? pw.value : pw.__typename === 'PriceRange' ? pw.min : 0;
  const custom = p.prices?.[0]?.customFields;
  const price = applyDiscount(base, custom?.discountPrice, custom?.discountPercentage);
  return {
    name: p.productName,
    images: image(p.productAsset?.preview),
    price,
    compareAt: price < base ? base : undefined,
    currency: p.currencyCode,
    stock: p.inStock === false ? 0 : undefined,
    badge: price < base ? { tone: 'sale', label: 'Sale' } : undefined,
    href: `/products/${p.slug}`,
    variantId: p.productVariantId,
  };
}

/**
 * The design-system card wired to the store: quick add goes through the
 * shared cart fetcher (so the header count and toast update), and the heart
 * saves to the wishlist, sending guests to sign in first.
 */
export function StoreProductCard({ product: listed, priority }: { product: StoreCard; priority?: boolean }) {
  const product = usePromotedCard(listed);
  const { activeOrderFetcher } = useOutletContext<OutletContext>();
  const wishlist = useFetcher();
  const navigate = useNavigate();
  const signedIn = !!useRootLoader().activeCustomer?.activeCustomer?.id;
  const [saved, setSaved] = useState(!!product.inWishlist);

  return (
    <ProductCard
      product={product}
      priority={priority}
      saved={saved}
      savePending={wishlist.state !== 'idle'}
      onToggleSave={() => {
        if (!signedIn) return navigate('/sign-in');
        if (!product.variantId) return;
        wishlist.submit(
          { productId: product.variantId, isFavourite: saved ? 'true' : 'false' },
          { method: 'post', action: '/api/wishlist' },
        );
        setSaved((s) => !s);
      }}
      onQuickAdd={
        product.variantId
          ? () =>
              activeOrderFetcher.submit(
                { action: 'addItemToOrder', variantId: product.variantId! },
                { method: 'post', action: '/api/active-order' },
              )
          : undefined
      }
    />
  );
}
