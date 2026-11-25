import { LoaderFunctionArgs, data, redirect, type MetaFunction } from 'react-router';
import { useLoaderData, useOutletContext, Link } from 'react-router';
import { getProductBySlug } from '~/providers/products/products';
import { useState } from 'react';
import { GitCompareArrows, ShoppingCart, Trash2, X } from 'lucide-react';
import { Badge, Button, Price, Switch } from '~/components/ds';
import { PageHeader } from '~/components/pagoda/page';
import { applyDiscount } from '~/components/pagoda/store-product';
import { APP_META_TITLE, PLACEHOLDER_IMAGE } from '~/constants';
import { cn } from '~/lib/utils';
import type { OutletContext } from '~/types';

export const meta: MetaFunction = () => [{ title: `Compare products - ${APP_META_TITLE}` }, { name: 'robots', content: 'noindex' }];
import { useCompare } from '~/utils/use-compare';
import { ProductVariantPrice } from '~/generated/graphql';

const MAX_COMPARE_ITEMS = 3;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const searchParams = url.searchParams;

  const compareItems: { slug: string; variantId: string }[] = [];
  for (let i = 1; i <= MAX_COMPARE_ITEMS; i++) {
    const slug = searchParams.get(`slug${i}`);
    const variantId = searchParams.get(`vid${i}`);
    if (typeof slug === 'string' && typeof variantId === 'string') {
      compareItems.push({ slug, variantId });
    }
  }

  if (compareItems.length < 2) {
    throw redirect('/?error=Please select at least 2 products to compare');
  }

  const productData = await Promise.all(
    compareItems.map(async (item) => {
      const { product } = await getProductBySlug(item.slug, { request });
      if (!product) return null;

      const variant = product.variants.find((v) => v.id === item.variantId);
      if (!variant) return null;

      const brand = product.facetValues.find((fv) => fv.facet.name === 'brand')?.name || '-';

      return {
        product,
        variant: {
          ...variant,
          productId: product.id,
          price: variant.priceWithTax,
          prices: variant.prices?.map((price) => {
            if (!price || typeof price !== 'object') {
              return null;
            }
            
            const typedPrice = price as ProductVariantPrice;
            return {
              __typename: typedPrice.__typename,
              currencyCode: typedPrice.currencyCode,
              currencyCodeName: typedPrice.currencyCodeName,
              customFields: typedPrice.customFields,
              discountPrice: typedPrice.discountPrice,
              isDefault: typedPrice.isDefault,
              price: typedPrice.price || variant.priceWithTax,
            };
          }).filter((price): price is NonNullable<typeof price> => price !== null) || [],
        },
        brand,
      };
    })
  );

  const filteredData = productData.filter((d): d is NonNullable<typeof d> => d !== null);

  return data({
    comparisons: filteredData,
  });
}

export default function ComparePage() {
  const { comparisons } = useLoaderData<typeof loader>();
  const { removeItem: forget, clearCompare } = useCompare();
  const { activeOrderFetcher } = useOutletContext<OutletContext>();
  const [diffOnly, setDiffOnly] = useState(false);
  const adding = activeOrderFetcher.state !== 'idle' ? activeOrderFetcher.formData?.get('variantId') : null;

  const remove = (variantId: string) => {
    forget(variantId);
    const rest = comparisons.filter((c) => c.variant.id !== variantId);
    if (rest.length < 2) return void (window.location.href = '/');
    const params = new URLSearchParams();
    rest.forEach((c, i) => {
      params.set(`slug${i + 1}`, c.product.slug);
      params.set(`vid${i + 1}`, c.variant.id);
    });
    window.location.href = `/compare?${params}`;
  };

  const stockLabel = (level: string) => (level === 'OUT_OF_STOCK' ? 'Out of stock' : level === 'LOW_STOCK' ? 'Low stock' : 'In stock');

  // Rows: brand, stock, then every spec any product has.
  const specKeys = [...new Set(comparisons.flatMap((c) => (c.variant.customFields?.specification ?? []).map((s) => s.key).filter((k): k is string => typeof k === 'string')))];
  const rows: { label: string; values: string[] }[] = [
    { label: 'Brand', values: comparisons.map((c) => c.brand) },
    { label: 'Availability', values: comparisons.map((c) => stockLabel(c.variant.stockLevel)) },
    ...specKeys.map((key) => ({
      label: key,
      values: comparisons.map((c) => c.variant.customFields?.specification?.find((s) => s.key === key)?.value || '—'),
    })),
  ];
  const differs = (r: { values: string[] }) => new Set(r.values.map((v) => v.trim().toLowerCase())).size > 1;
  const shown = diffOnly ? rows.filter(differs) : rows;
  const cols = `minmax(120px,200px) repeat(${comparisons.length}, minmax(200px,1fr))`;

  return (
    <div className="font-text text-ink-900 antialiased">
      <PageHeader
        crumbs={[{ label: 'Compare' }]}
        title="Compare products"
        lede="Side by side, spec by spec. Find the one that fits."
        actions={
          <Button variant="ghost" leadingIcon={<Trash2 className="h-4 w-4" />} onClick={() => { clearCompare(); window.location.href = '/'; }}>
            Clear all
          </Button>
        }
      />

      <div className="container py-8 sm:py-10">
        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-small text-ink-500">
            <GitCompareArrows className="h-4 w-4" />
            {comparisons.length} products · {rows.filter(differs).length} differences
          </p>
          <Switch label="Only show differences" checked={diffOnly} onCheckedChange={setDiffOnly} />
        </div>

        <div className="-mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:thin] sm:mx-0 sm:px-0">
          <div role="table" aria-label="Product comparison" className="min-w-max overflow-hidden rounded-card bg-white ring-1 ring-ink-100 sm:min-w-0">
            {/* Product header row */}
            <div role="row" className="grid border-b border-ink-100" style={{ gridTemplateColumns: cols }}>
              <div role="columnheader" className="sticky left-0 z-10 flex items-end bg-ink-25 p-4 text-micro uppercase text-ink-500">
                Product
              </div>
              {comparisons.map((c) => {
                const base = c.variant.priceWithTax;
                const custom = c.variant.prices?.[0]?.customFields;
                const price = applyDiscount(base, custom?.discountPrice, custom?.discountPercentage);
                const out = c.variant.stockLevel === 'OUT_OF_STOCK';
                const img = c.variant.featuredAsset?.preview || c.product.featuredAsset?.preview;
                return (
                  <div role="columnheader" key={c.variant.id} className="relative flex flex-col gap-3 border-l border-ink-100 p-4">
                    <button
                      type="button"
                      onClick={() => remove(c.variant.id)}
                      aria-label={`Remove ${c.variant.name} from compare`}
                      className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-400 shadow-e1 ring-1 ring-ink-100 transition-colors hover:text-danger-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <Link to={`/products/${c.product.slug}?variant=${c.variant.id}`} prefetch="intent" className="group/cmp block">
                      <span className="flex h-40 items-center justify-center rounded-[12px] bg-ink-50 p-4">
                        <img src={img ? `${img}?preset=medium&format=webp` : PLACEHOLDER_IMAGE} alt="" className="h-full w-full object-contain mix-blend-multiply transition-transform duration-slow ease-spring group-hover/cmp:scale-105" />
                      </span>
                      <span className="mt-3 line-clamp-2 min-h-[2.75rem] text-body font-semibold text-ink-900 group-hover/cmp:text-brand-700">{c.variant.name}</span>
                    </Link>
                    <Price amount={price} compareAt={price < base ? base : undefined} currency={c.variant.currencyCode} />
                    <Button
                      size="sm"
                      variant={out ? 'secondary' : 'primary'}
                      disabled={out}
                      loading={adding === c.variant.id}
                      leadingIcon={<ShoppingCart className="h-4 w-4" />}
                      onClick={() => activeOrderFetcher.submit({ action: 'addItemToOrder', variantId: c.variant.id }, { method: 'post', action: '/api/active-order' })}
                    >
                      {out ? 'Out of stock' : 'Add to cart'}
                    </Button>
                  </div>
                );
              })}
            </div>

            {shown.length === 0 && <p className="p-8 text-center text-body text-ink-500">These products match on every listed spec.</p>}
            {shown.map((r, i) => {
              const diff = differs(r);
              return (
                <div role="row" key={r.label} className={cn('grid', i % 2 === 1 && 'bg-ink-25/60')} style={{ gridTemplateColumns: cols }}>
                  <div role="rowheader" className={cn('sticky left-0 z-10 flex items-center gap-2 p-4 text-small font-medium capitalize text-ink-600', i % 2 === 1 ? 'bg-ink-25' : 'bg-white')}>
                    {r.label}
                    {diff && !diffOnly && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-flame-500" title="Differs" />}
                  </div>
                  {r.values.map((v, j) => (
                    <div role="cell" key={j} className="border-l border-ink-100 p-4 text-body text-ink-900">
                      {r.label === 'Availability' ? (
                        <Badge tone={v === 'Out of stock' ? 'danger' : v === 'Low stock' ? 'warning' : 'success'}>{v}</Badge>
                      ) : (
                        v
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
