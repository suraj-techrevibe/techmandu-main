import { ArrowLeft, ArrowRight, PackageSearch, SlidersHorizontal } from 'lucide-react';
import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useNavigation, useSearchParams } from 'react-router';
import { Breadcrumbs, Button, Checkbox, Chip, EmptyState, formatMoney, RangeSlider, SelectMenu, Sheet } from '~/components/ds';
import { useCurrency } from '~/contexts/currencyContext';
import type { SearchFacetValuesQuery, SearchQuery } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import { fromSearchProduct, StoreProductCard } from './store-product';

type FacetValues = SearchFacetValuesQuery['search']['facetValues'];
type FacetGroup = { id: string; name: string; values: { id: string; name: string; count: number; selected: boolean }[] };

/**
 * Groups facet values by facet, keeping counts. Options that match every
 * result (e.g. "Mobile Phones" on the Mobile Phones page) can't narrow
 * anything, so they are dropped, and so are groups left with one option.
 */
function groupFacets(values: FacetValues, selected: string[], total: number): FacetGroup[] {
  const groups = new Map<string, FacetGroup>();
  for (const { facetValue, count } of values) {
    if (count >= total && !selected.includes(facetValue.id)) continue;
    const g = groups.get(facetValue.facet.id) ?? { id: facetValue.facet.id, name: facetValue.facet.name, values: [] };
    g.values.push({ id: facetValue.id, name: facetValue.name, count, selected: selected.includes(facetValue.id) });
    groups.set(g.id, g);
  }
  return [...groups.values()]
    .map((g) => ({ ...g, values: g.values.sort((a, b) => b.count - a.count) }))
    .filter((g) => g.values.length > 1 || g.values.some((v) => v.selected));
}

function useListingParams() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const update = (mutate: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(params);
    mutate(next);
    next.delete('page');
    navigate({ pathname: location.pathname, search: next.toString() }, { preventScrollReset: true });
  };
  return { params, update };
}

/* ------------------------------------------------------------ Filter panel */

function FacetGroupList({ group, onToggle }: { group: FacetGroup; onToggle: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? group.values : group.values.slice(0, 6);
  return (
    <div role="group" aria-labelledby={`facet-${group.id}`} className="border-t border-ink-100 py-5">
      <h3 id={`facet-${group.id}`} className="mb-3 text-body font-semibold text-ink-950">
        {group.name}
      </h3>
      <div className="grid gap-3">
        {visible.map((v) => (
          <div key={v.id} className="flex items-center justify-between gap-3">
            <Checkbox checked={v.selected} onCheckedChange={() => onToggle(v.id)} label={<span className="font-normal">{v.name}</span>} />
            <span className="ds-tabular text-small text-ink-400">{v.count}</span>
          </div>
        ))}
      </div>
      {group.values.length > 6 && (
        <button type="button" onClick={() => setExpanded((e) => !e)} className="mt-3 text-small font-semibold text-brand-700 hover:underline">
          {expanded ? 'Show less' : `Show all ${group.values.length}`}
        </button>
      )}
    </div>
  );
}

export type PriceBounds = { min: number; max: number } | null;

/** A slider step that lands on round figures (1, 5, 10, 50, 100…). */
function niceStep(span: number) {
  const raw = span / 100;
  const mag = 10 ** Math.floor(Math.log10(Math.max(raw, 1)));
  return [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? mag * 10;
}

/**
 * Price as a range slider between the cheapest and dearest match, with
 * editable min/max boxes. Dragging updates the labels live; the listing
 * refetches once, on release.
 */
function PriceFilter({ bounds }: { bounds: PriceBounds }) {
  const { params, update } = useListingParams();
  const { currency } = useCurrency();
  const minParam = params.get('minPrice');
  const maxParam = params.get('maxPrice');

  const step = bounds ? niceStep(bounds.max - bounds.min) : 1;
  const floor = bounds ? Math.floor(bounds.min / step) * step : 0;
  const ceil = bounds ? Math.ceil(bounds.max / step) * step : 0;
  const clamp = (n: number) => Math.min(ceil, Math.max(floor, n));
  const fromParams = (): [number, number] => [
    clamp(minParam ? Number(minParam) : floor),
    clamp(maxParam ? Number(maxParam) : ceil),
  ];

  const [range, setRange] = useState<[number, number]>(fromParams);
  useEffect(() => {
    setRange(fromParams());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minParam, maxParam, floor, ceil]);

  if (!bounds) return null;

  const commit = ([lo, hi]: number[]) =>
    update((p) => {
      if (lo <= floor && hi >= ceil) {
        p.delete('minPrice');
        p.delete('maxPrice');
      } else {
        p.set('minPrice', String(lo));
        p.set('maxPrice', String(hi));
      }
    });
  const money = (n: number) => formatMoney(n * 100, currency);

  return (
    <div role="group" aria-labelledby="facet-price" className="pb-5">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h3 id="facet-price" className="text-body font-semibold text-ink-950">
          Price
        </h3>
        {(minParam || maxParam) && (
          <button type="button" onClick={() => commit([floor, ceil])} className="text-small font-semibold text-brand-700 hover:underline">
            Reset
          </button>
        )}
      </div>
      <div className="px-3">
        <RangeSlider
          label="Price"
          min={floor}
          max={ceil}
          step={step}
          value={range}
          formatValue={money}
          onValueChange={(v) => setRange([v[0], v[1]])}
          onValueCommit={commit}
        />
      </div>
      <form
        className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const lo = clamp(Math.min(range[0], range[1]));
          const hi = clamp(Math.max(range[0], range[1]));
          commit([lo, hi]);
        }}
      >
        {(['Min', 'Max'] as const).map((label, i) => (
          <Fragment key={label}>
            {i === 1 && <span className="text-ink-300">–</span>}
            <label className="flex h-10 min-w-0 items-center gap-1 rounded-control border border-ink-200 bg-white px-2.5 transition-[border-color,box-shadow] focus-within:border-brand-500 focus-within:shadow-focus">
              <span className="text-micro uppercase text-ink-400">{label}</span>
              <input
                inputMode="numeric"
                value={range[i]}
                onChange={(e) => {
                  const n = Number(e.target.value.replace(/\D/g, '')) || 0;
                  setRange((r) => (i === 0 ? [n, r[1]] : [r[0], n]));
                }}
                onBlur={(e) => e.currentTarget.form?.requestSubmit()}
                className="ds-tabular h-full w-full min-w-0 border-0 bg-transparent p-0 text-right text-small font-medium text-ink-900 focus:outline-none focus:ring-0"
                aria-label={`${label}imum price`}
              />
            </label>
          </Fragment>
        ))}
        <button type="submit" className="sr-only">
          Apply price
        </button>
      </form>
      <p className="ds-tabular mt-2 text-small text-ink-500">
        {money(range[0])} – {money(range[1])}
      </p>
    </div>
  );
}

function FilterPanel({ groups, bounds }: { groups: FacetGroup[]; bounds: PriceBounds }) {
  const { update } = useListingParams();
  const toggle = (id: string) =>
    update((p) => {
      const ids = p.getAll('fvid');
      p.delete('fvid');
      (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]).forEach((x) => p.append('fvid', x));
    });
  return (
    <div>
      <PriceFilter bounds={bounds} />
      {groups.map((g) => (
        <FacetGroupList key={g.id} group={g} onToggle={toggle} />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------- Pagination */

function Pagination({ page, pages }: { page: number; pages: number }) {
  const [params] = useSearchParams();
  if (pages <= 1) return null;
  const href = (n: number) => {
    const p = new URLSearchParams(params);
    if (n === 1) p.delete('page');
    else p.set('page', String(n));
    const s = p.toString();
    return s ? `?${s}` : '?';
  };
  // 1 … 4 5 6 … 12
  const nums = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const item = 'flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-body font-semibold transition-[background-color,color,transform] duration-fast active:scale-95';
  return (
    <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-1">
      <Link to={href(Math.max(1, page - 1))} aria-disabled={page === 1} aria-label="Previous page" className={cn(item, 'text-ink-700 hover:bg-ink-100', page === 1 && 'pointer-events-none opacity-35')}>
        <ArrowLeft className="h-4 w-4" />
      </Link>
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-ink-400">…</span>}
          <Link to={href(n)} aria-current={n === page ? 'page' : undefined} className={cn(item, 'ds-tabular', n === page ? 'bg-ink-950 text-white' : 'text-ink-700 hover:bg-ink-100')}>
            {n}
          </Link>
        </span>
      ))}
      <Link to={href(Math.min(pages, page + 1))} aria-disabled={page === pages} aria-label="Next page" className={cn(item, 'text-ink-700 hover:bg-ink-100', page === pages && 'pointer-events-none opacity-35')}>
        <ArrowRight className="h-4 w-4" />
      </Link>
    </nav>
  );
}

/* ----------------------------------------------------------------- Listing */

export function ProductListing({
  eyebrow,
  title,
  description,
  breadcrumbs,
  subcategories = [],
  result,
  facets,
  facetValueIds,
  facetTotal,
  page,
  limit,
  priceBounds = null,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs: { label: string; href?: string }[];
  subcategories?: { name: string; slug: string; image?: string }[];
  result: SearchQuery['search'];
  facets: FacetValues;
  facetValueIds: string[];
  /** Result count without facet filters, to spot options that match everything. */
  facetTotal: number;
  page: number;
  limit: number;
  /** Cheapest and dearest match, in whole units of the visitor's currency. */
  priceBounds?: PriceBounds;
}) {
  const { params, update } = useListingParams();
  const navigation = useNavigation();
  const location = useLocation();
  const { currency } = useCurrency();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const groups = useMemo(() => groupFacets(facets, facetValueIds, facetTotal), [facets, facetValueIds, facetTotal]);
  const products = result.items.map(fromSearchProduct);
  const loading = navigation.state === 'loading' && navigation.location?.pathname === location.pathname;
  const pages = Math.ceil(result.totalItems / limit);

  const selected = groups.flatMap((g) => g.values.filter((v) => v.selected));
  const minPrice = params.get('minPrice');
  const maxPrice = params.get('maxPrice');
  const activeCount = selected.length + (minPrice ? 1 : 0);
  const sort = params.get('sortprice') ?? 'relevance';
  const clearAll = () =>
    update((p) => {
      p.delete('fvid');
      p.delete('minPrice');
      p.delete('maxPrice');
    });

  return (
    <div className="font-text text-ink-900 antialiased">
      {/* Top progress bar while results load */}
      <div className={cn('fixed inset-x-0 top-0 z-[70] h-0.5 origin-left bg-flame-500 transition-[transform,opacity] duration-slower ease-out-expo', loading ? 'scale-x-75 opacity-100' : 'scale-x-100 opacity-0')} aria-hidden="true" />

      <section className="border-b border-ink-100 bg-ink-25">
        <div className="container py-8 sm:py-10">
          <Breadcrumbs items={breadcrumbs} />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              {eyebrow && <p className="text-micro uppercase text-flame-600">{eyebrow}</p>}
              <h1 className="mt-1 font-display text-display-xl text-ink-950">{title}</h1>
              {description && <p className="mt-2 max-w-2xl text-body-lg text-ink-600">{description}</p>}
            </div>
            <p className="ds-tabular text-body text-ink-500">
              {result.totalItems.toLocaleString('en-IN')} product{result.totalItems === 1 ? '' : 's'}
            </p>
          </div>
          {subcategories.length > 0 && (
            <ul className="-mx-4 mt-7 flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
              {subcategories.map((s) => (
                <li key={s.slug} className="snap-start">
                  <Link
                    to={`/collections/${s.slug}`}
                    prefetch="intent"
                    className="group/sub flex h-14 items-center gap-3 rounded-full border border-ink-200 bg-white py-1.5 pl-1.5 pr-5 shadow-e1 transition-[border-color,box-shadow,transform] duration-base ease-out-expo hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-e2"
                  >
                    <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-ink-50">
                      {s.image ? (
                        <img src={`${s.image}?preset=thumb&format=webp`} alt="" className="h-9 w-9 object-contain mix-blend-multiply transition-transform duration-slow ease-spring group-hover/sub:scale-110" />
                      ) : (
                        <span className="font-display text-title text-ink-400">{s.name.charAt(0)}</span>
                      )}
                    </span>
                    <span className="whitespace-nowrap text-small font-semibold text-ink-800">{s.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="container grid gap-10 py-8 lg:grid-cols-[264px_minmax(0,1fr)] lg:py-10">
        {/* Desktop filters */}
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-[200px] max-h-[calc(100vh-220px)] overflow-y-auto overscroll-contain pr-2 [scrollbar-width:thin]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-title text-ink-950">Filters</h2>
              {activeCount > 0 && (
                <button type="button" onClick={clearAll} className="text-small font-semibold text-brand-700 hover:underline">
                  Clear all
                </button>
              )}
            </div>
            <FilterPanel groups={groups} bounds={priceBounds} />
          </div>
        </aside>

        <div className="min-w-0">
          {/* Toolbar */}
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <Button variant="outline" className="lg:hidden" onClick={() => setFiltersOpen(true)} leadingIcon={<SlidersHorizontal className="h-4 w-4" />}>
              Filters
              {activeCount > 0 && <span className="ds-tabular ml-0.5 rounded-full bg-brand-700 px-1.5 text-[11px] text-white">{activeCount}</span>}
            </Button>
            <div className="hidden min-w-0 flex-1 flex-wrap items-center gap-2 sm:flex">
              {minPrice && maxPrice && (
                <Chip
                  selected
                  onToggle={() => update((p) => (p.delete('minPrice'), p.delete('maxPrice')))}
                  onRemove={() => update((p) => (p.delete('minPrice'), p.delete('maxPrice')))}
                >
                  {formatMoney(Number(minPrice) * 100, currency)} – {Number(maxPrice) >= 1e7 ? 'any' : formatMoney(Number(maxPrice) * 100, currency)}
                </Chip>
              )}
              {selected.map((v) => {
                const remove = () =>
                  update((p) => {
                    const ids = p.getAll('fvid').filter((x) => x !== v.id);
                    p.delete('fvid');
                    ids.forEach((x) => p.append('fvid', x));
                  });
                return (
                  <Chip key={v.id} selected onToggle={remove} onRemove={remove}>
                    {v.name}
                  </Chip>
                );
              })}
              {activeCount > 1 && (
                <button type="button" onClick={clearAll} className="px-2 text-small font-semibold text-ink-500 hover:text-ink-900">
                  Clear all
                </button>
              )}
            </div>
            <div className="ml-auto">
              <SelectMenu
                label="Sort by"
                value={sort}
                onChange={(v) => update((p) => (v === 'relevance' ? p.delete('sortprice') : p.set('sortprice', v)))}
                className="h-11 border border-ink-200 bg-white px-4 text-body text-ink-900 shadow-e1 hover:border-ink-300 data-[state=open]:bg-white"
                trigger={
                  <span>
                    <span className="hidden text-ink-500 sm:inline">Sort: </span>
                    {{ relevance: 'Recommended', asc: 'Price: low to high', desc: 'Price: high to low' }[sort] ?? 'Recommended'}
                  </span>
                }
                options={[
                  { value: 'relevance', label: 'Recommended' },
                  { value: 'asc', label: 'Price: low to high' },
                  { value: 'desc', label: 'Price: high to low' },
                ]}
              />
            </div>
          </div>

          {/* Results */}
          {products.length === 0 ? (
            <div className="rounded-sheet border border-dashed border-ink-200">
              <EmptyState
                icon={<PackageSearch />}
                title="Nothing matches those filters"
                action={activeCount > 0 ? <Button variant="outline" onClick={clearAll}>Clear filters</Button> : <Button asChild variant="outline"><Link to="/">Back to home</Link></Button>}
              >
                Try removing a filter or widening the price range.
              </EmptyState>
            </div>
          ) : (
            <ul className={cn('grid grid-cols-2 gap-x-4 gap-y-10 transition-opacity duration-base md:grid-cols-3 xl:grid-cols-4', loading && 'opacity-50')}>
              {products.map((p, i) => (
                <li key={p.href} className="animate-rise" style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}>
                  <StoreProductCard product={p} priority={i < 4} />
                </li>
              ))}
            </ul>
          )}
          <Pagination page={page} pages={pages} />
        </div>
      </div>

      {/* Mobile filters */}
      <Sheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        side="bottom"
        title="Filters"
        description={activeCount ? `${activeCount} applied` : 'Narrow down the results'}
        footer={
          <div className="flex gap-3">
            {activeCount > 0 && (
              <Button variant="ghost" onClick={clearAll}>
                Clear
              </Button>
            )}
            <Button block onClick={() => setFiltersOpen(false)} loading={loading}>
              Show {result.totalItems.toLocaleString('en-IN')} products
            </Button>
          </div>
        }
      >
        <FilterPanel groups={groups} bounds={priceBounds} />
      </Sheet>
    </div>
  );
}
