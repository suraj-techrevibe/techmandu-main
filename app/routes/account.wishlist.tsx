import { Heart } from 'lucide-react';
import { Link, useLoaderData } from 'react-router';
import { LoaderFunctionArgs, data, redirect } from 'react-router';
import { Button, EmptyState } from '~/components/ds';
import { useCurrency } from '~/contexts/currencyContext';
import { AccountHeading } from '~/components/pagoda/account/shell';
import { StoreProductCard, type StoreCard } from '~/components/pagoda/store-product';
import { getActiveCustomer } from '~/providers/customer/customer';
import { getWishlists } from '~/providers/wishlist/wishlist';

export async function loader({ request }: LoaderFunctionArgs) {
  const { activeCustomer } = await getActiveCustomer({ request });

  if (!activeCustomer) {
    return redirect('/sign-in');
  }

  const wishlists = await getWishlists({ request });

  return data({ wishlists });
}

type WishlistItem = Awaited<ReturnType<typeof getWishlists>>['items'][number];

/** A wishlist entry as shop-grid card props. */
function toCard({ productVariant: v }: WishlistItem, currency: string): StoreCard {
  return {
    name: v.name,
    brand: v.product.collections[0]?.name,
    images: v.product.featuredAsset?.preview ? [`${v.product.featuredAsset.preview}?preset=medium&format=webp`] : [],
    // priceWithTax comes back in the visitor's currency (see graphqlWrapper).
    price: v.priceWithTax,
    currency,
    stock: v.stockLevel === 'OUT_OF_STOCK' ? 0 : undefined,
    href: `/products/${v.product.slug}?variant=${v.id}`,
    variantId: v.id,
    inWishlist: true,
  };
}

export default function Wishlist() {
  const { wishlists } = useLoaderData<typeof loader>();
  const items = wishlists.items;
  const { currency } = useCurrency();

  return (
    <div>
      <AccountHeading
        title="Wishlist"
        lede={items.length ? `${items.length} saved item${items.length === 1 ? '' : 's'}. Tap the heart to remove one.` : undefined}
      />
      {items.length === 0 ? (
        <div className="rounded-card bg-white shadow-e1 ring-1 ring-ink-100">
          <EmptyState
            icon={<Heart />}
            title="Your wishlist is empty"
            action={
              <Button asChild>
                <Link to="/search">Browse products</Link>
              </Button>
            }
          >
            Tap the heart on any product to save it here for later.
          </EmptyState>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
          {items.map((item, i) => (
            <li key={item.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
              <StoreProductCard product={toCard(item, currency)} priority={i < 4} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
