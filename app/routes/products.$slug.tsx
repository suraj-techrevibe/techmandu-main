import type { LoaderFunctionArgs, MetaFunction, ShouldRevalidateFunction } from 'react-router';
import { data, redirect, useLoaderData, useSearchParams } from 'react-router';
import { useRef } from 'react';
import { Breadcrumbs } from '~/components/ds';
import { ProductRail } from '~/components/pagoda/home';
import { BuyBox, Gallery, MobileBuyBar, ProductDetails } from '~/components/pagoda/product';
import { fromListProduct } from '~/components/pagoda/store-product';
import { APP_META_TITLE } from '~/constants';
import type { ProductsQuery } from '~/generated/graphql';
import { getProductBySlug, getProductPromotions, getRelatedProducts } from '~/providers/products/products';
import { getSessionStorage } from '~/sessions';
import { pickPurchasableVariant } from '~/utils/stock';
import { isGiftComboSlug, isUnlisted, LUCKY_DRAW_PATH } from '~/utils/lucky-draw';


const plain = (html?: string | null) => (html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => {
  const product = loaderData?.product;
  if (!product) return [{ title: APP_META_TITLE }];
  const description = plain(product.description).slice(0, 160) || `Buy ${product.name} at TechMandu.`;
  const image = product.featuredAsset?.preview;
  const brand = product.facetValues.find((f) => f.facet.code === 'brand')?.name;
  return [
    { title: `${product.name} - ${APP_META_TITLE}` },
    { name: 'description', content: description },
    { property: 'og:title', content: product.name },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'product' },
    ...(image ? [{ property: 'og:image', content: `${image}?preset=large` }] : []),
    // Product structured data (price, stock, brand) for search engines.
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        image: product.assets.map((a) => a.preview),
        description: description,
        sku: product.variants[0]?.sku,
        ...(brand ? { brand: { '@type': 'Brand', name: brand } } : {}),
        offers: product.variants.map((v) => ({
          '@type': 'Offer',
          sku: v.sku,
          price: (v.priceWithTax / 100).toFixed(2),
          priceCurrency: v.currencyCode,
          availability: v.stockLevel === 'OUT_OF_STOCK' ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
        })),
      },
    },
  ];
};

export async function loader({ params, request }: LoaderFunctionArgs) {
  // The lucky-draw gift combos aren't for sale: they're redeemed on their own page.
  if (isGiftComboSlug(params.slug)) {
    throw redirect(LUCKY_DRAW_PATH);
  }
  const productPromise = getProductBySlug(params.slug!, { request });
  const relatedProductsPromise = getRelatedProducts(params.slug!, { request });

  const [{ product }, relatedProducts] = await Promise.all([
    productPromise,
    relatedProductsPromise,
  ]);

  if (!product) {
    throw new Response('Not Found', {
      status: 404,
    });
  }

  const promotions = await getProductPromotions(product.id, { request });

  const sessionStorage = await getSessionStorage();
  const session = await sessionStorage.getSession(
    request?.headers.get('Cookie'),
  );
  const error = session.get('activeOrderError');
  return data(
    {
      product: product!,
      promotions,
      error,
      relatedProducts: relatedProducts.relatedProducts.filter((p) => !isUnlisted(p)),
    },
    // Only write the cookie to clear a flashed error; rewriting it on every
    // view could race other responses that carry a fresh session token.
    error
      ? { headers: { 'Set-Cookie': await sessionStorage.commitSession(session) } }
      : undefined,
  );
}

export const shouldRevalidate: ShouldRevalidateFunction = () => true;

export default function ProductSlug() {
  const { product, relatedProducts, promotions } = useLoaderData<typeof loader>();
  const [params, setParams] = useSearchParams();
  // Default to a variant that can be bought, so the page opens ready to add to cart.
  const variant = product.variants.find((v) => v.id === params.get('variant')) ?? pickPurchasableVariant(product.variants) ?? product.variants[0];
  const buyRef = useRef<HTMLDivElement>(null);
  const images = (variant.assets?.length ? variant.assets : product.assets).map((a) => a.preview);
  const crumbs = (product.collections[product.collections.length - 1]?.breadcrumbs ?? []).filter((b) => b.name !== '__root_collection__');
  const related = (relatedProducts as unknown as ProductsQuery['products']['items']).map(fromListProduct);

  return (
    <div key={product.id} className="font-text text-ink-900 antialiased">
      <div className="container pb-24 pt-6 md:pb-10">
        <Breadcrumbs
          items={[{ label: 'Home', href: '/' }, ...crumbs.map((b) => ({ label: b.name, href: `/collections/${b.slug}` })), { label: product.name }]}
        />
        <div className="mt-6 grid gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="md:sticky md:top-[200px] md:self-start">
            <Gallery images={images} name={product.name} />
          </div>
          <div ref={buyRef}>
            <BuyBox
              product={product}
              variant={variant}
              promotions={promotions}
              onVariant={(v) =>
                setParams(
                  (p) => {
                    p.set('variant', v.id);
                    return p;
                  },
                  { replace: true, preventScrollReset: true },
                )
              }
            />
          </div>
        </div>
        <section className="mt-16 lg:mt-24">
          <ProductDetails product={product} variant={variant} />
        </section>
      </div>
      {related.length > 0 && <ProductRail eyebrow="Keep exploring" title="You may also like" products={related} />}
      <MobileBuyBar product={product} variant={variant} watch={buyRef} />
    </div>
  );
}
