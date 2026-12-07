import { ArrowLeft, ArrowRight, Building2, Coins, ServerCog } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Button, Price } from '~/components/ds';
import { cn } from '~/lib/utils';
import { StoreProductCard, usePromotedCard, type StoreCard } from './store-product';

/*
 * The storefront home. It leads with products, not slogans: the store's own
 * banners when it has them, otherwise real featured, discounted and new items.
 * Flat colour blocks, product photos on a warm studio backdrop, plain words.
 */

/* --------------------------------------------------------------- Section */

export function SectionHeading({
  title,
  action,
  className,
}: {
  /** Kept for callers that still pass one; no longer shown. */
  eyebrow?: string;
  title: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('mb-6 flex items-end justify-between gap-4 border-b border-ink-200 pb-3', className)}>
      <h2 className="font-display text-display-lg text-ink-950">{title}</h2>
      {action}
    </div>
  );
}

function ViewAll({ to, children = 'View all' }: { to: string; children?: ReactNode }) {
  return (
    <Link
      to={to}
      prefetch="intent"
      className="group/all inline-flex shrink-0 items-center gap-1 pb-1 text-body font-semibold text-brand-700 hover:text-brand-900"
    >
      {children}
      <ArrowRight className="h-4 w-4 transition-transform duration-base group-hover/all:translate-x-0.5" />
    </Link>
  );
}

/** Product photos look best at a larger preset in the big tiles. */
const large = (url?: string) => url?.replace('preset=medium', 'preset=large');

const percentOff = (p: StoreCard) => (p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0);

/* ------------------------------------------------------------- Showcase */

export type HomeBanner = {
  id: string;
  title?: string | null;
  description?: string | null;
  ctaLink?: string | null;
  ctaText?: string | null;
  image?: { preview: string } | null;
};

const BANNER_MS = 6000;

/** The store's own campaign banners, managed in the admin. */
function BannerCarousel({ banners }: { banners: HomeBanner[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || banners.length < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % banners.length), BANNER_MS);
    return () => clearTimeout(t);
  }, [index, paused, banners.length]);
  const go = (d: number) => setIndex((i) => (i + d + banners.length) % banners.length);

  return (
    <div
      className="relative overflow-hidden rounded-card bg-ink-100"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="flex transition-transform duration-slower ease-out-expo" style={{ transform: `translateX(-${index * 100}%)` }}>
        {banners.map((b, i) => {
          const body = (
            <>
              {b.image && (
                <img
                  src={`${b.image.preview}?preset=large&format=webp`}
                  alt={b.title ?? ''}
                  className="h-full w-full object-cover"
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
              )}
              {(b.title || b.ctaText) && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-5 pt-16 text-white sm:p-8 sm:pt-24">
                  {b.title && <p className="max-w-xl font-display text-display-lg">{b.title}</p>}
                  {b.description && <p className="mt-1 max-w-xl text-body text-white/85">{b.description}</p>}
                  {b.ctaText && (
                    <span className="mt-4 inline-flex items-center gap-1.5 rounded-control bg-white px-4 py-2.5 text-body font-semibold text-ink-950">
                      {b.ctaText}
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </div>
              )}
            </>
          );
          return (
            <div key={b.id} className="relative aspect-[4/3] w-full shrink-0 sm:aspect-[21/8]" aria-hidden={i !== index}>
              {b.ctaLink ? (
                <Link to={b.ctaLink} tabIndex={i === index ? 0 : -1} className="block h-full">
                  {body}
                </Link>
              ) : (
                body
              )}
            </div>
          );
        })}
      </div>
      {banners.length > 1 && (
        <>
          <div className="absolute bottom-3 right-4 flex gap-1.5">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Show banner ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cn('h-2 rounded-full bg-white transition-[width,opacity] duration-base', i === index ? 'w-6' : 'w-2 opacity-60')}
              />
            ))}
          </div>
          {[
            [-1, ArrowLeft, 'Previous banner', 'left-3'],
            [1, ArrowRight, 'Next banner', 'right-3'],
          ].map(([d, Icon, label, side]) => {
            const I = Icon as typeof ArrowLeft;
            return (
              <button
                key={label as string}
                type="button"
                aria-label={label as string}
                onClick={() => go(d as number)}
                className={cn(
                  'absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink-900 shadow-e2 transition-transform duration-fast active:scale-90 sm:flex',
                  side as string,
                )}
              >
                <I className="h-4 w-4" />
              </button>
            );
          })}
        </>
      )}
    </div>
  );
}

/** The lead product: big photo on a white stage, name, price, buy. */
function LeadTile({ product: listed }: { product: StoreCard }) {
  const product = usePromotedCard(listed);
  return (
    <Link
      to={product.href!}
      prefetch="intent"
      className="group/lead relative col-span-2 flex flex-col gap-5 overflow-hidden rounded-card bg-brand-50 p-4 sm:p-6 lg:row-span-2 lg:min-h-[520px] lg:flex-row lg:items-stretch lg:gap-8 lg:p-8"
    >
      <div className="order-2 flex flex-col justify-center px-1 pb-1 lg:order-1 lg:w-[42%] lg:px-0 lg:pb-0">
        {product.brand && <p className="text-small font-semibold uppercase tracking-wide text-flame-600">{product.brand}</p>}
        <h1 className="mt-1 line-clamp-3 font-display text-title-lg font-semibold text-ink-950 sm:text-display-lg sm:font-semibold">{product.name}</h1>
        <Price amount={product.price} compareAt={product.compareAt} currency={product.currency} size="xl" className="mt-3 lg:mt-4" />
        <span className="mt-5 inline-flex h-11 w-fit items-center gap-2 rounded-control bg-brand-700 px-6 text-body font-semibold text-white transition-colors duration-base group-hover/lead:bg-brand-800 lg:mt-7">
          Shop now
          <ArrowRight className="h-4 w-4 transition-transform duration-base group-hover/lead:translate-x-0.5" />
        </span>
      </div>
      <div className="order-1 flex h-48 items-center justify-center rounded-[12px] bg-white p-5 sm:h-72 lg:order-2 lg:h-auto lg:flex-1">
        <img
          src={large(product.images[0])}
          alt={product.name}
          className="max-h-full w-auto object-contain transition-transform duration-slower ease-out-expo group-hover/lead:scale-[1.04] lg:max-h-[400px]"
          loading="eager"
          fetchPriority="high"
        />
      </div>
    </Link>
  );
}

/**
 * A smaller, flat-colour tile: a deal or a new arrival. Two side by side on
 * phones (photo on top); text beside an inset photo stage on wider screens.
 */
function SideTile({
  product: listed,
  label,
  stamp,
  tone,
}: {
  product: StoreCard;
  label: string;
  stamp?: string;
  tone: 'flame' | 'navy';
}) {
  const product = usePromotedCard(listed);
  return (
    <Link
      to={product.href!}
      prefetch="intent"
      className={cn(
        'group/side relative flex flex-col overflow-hidden rounded-card p-3 text-white sm:min-h-[230px] sm:p-6',
        tone === 'flame' ? 'bg-flame-600' : 'bg-brand-700',
      )}
    >
      <div className="mb-3 flex h-28 items-center justify-center rounded-[10px] bg-white p-3 sm:absolute sm:bottom-4 sm:right-4 sm:top-4 sm:mb-0 sm:h-auto sm:w-[44%] sm:rounded-[12px] sm:p-4">
        <img
          src={product.images[0]}
          alt=""
          className="max-h-full w-auto object-contain transition-transform duration-slower ease-out-expo group-hover/side:scale-105 sm:max-h-[150px]"
          loading="eager"
        />
      </div>
      <div className="relative z-10 flex flex-1 flex-col sm:w-[50%]">
        <p className="text-small font-semibold text-white/80">{label}</p>
        {stamp && <p className="mt-0.5 font-display text-title-lg font-bold leading-tight sm:mt-1 xl:text-display-lg">{stamp}</p>}
        <p className="mt-1.5 line-clamp-2 text-small font-semibold sm:mt-2 sm:text-body">{product.name}</p>
        <Price amount={product.price} compareAt={product.compareAt} currency={product.currency} size="sm" showSavings={false} className="mt-auto pt-2 sm:pt-3 [&_*]:!text-white [&_s]:!text-white/60" />
      </div>
    </Link>
  );
}

export function Showcase({
  banners,
  lead,
  deal,
  fresh,
  feature,
}: {
  banners: HomeBanner[];
  lead?: StoreCard;
  deal?: StoreCard;
  fresh?: StoreCard;
  /** Takes the lead tile's place: a campaign rather than a product. */
  feature?: ReactNode;
}) {
  const withImages = banners.filter((b) => b.image?.preview);
  if (withImages.length) {
    return (
      <section className="container pt-4 sm:pt-6">
        <BannerCarousel banners={withImages} />
      </section>
    );
  }
  if (!lead && !feature) return null;
  const pct = deal ? percentOff(deal) : 0;
  return (
    <section className="container grid grid-cols-2 gap-3 pt-4 sm:pt-6 lg:grid-cols-3 lg:grid-rows-2">
      {feature ? (
        <>
          {/* The lead product's name is the page heading; a campaign tile isn't one. */}
          <h1 className="sr-only">TechMandu: genuine phones, laptops and accessories in Nepal</h1>
          {feature}
        </>
      ) : (
        lead && <LeadTile product={lead} />
      )}
      {deal && <SideTile product={deal} label={pct ? 'Deal of the week' : 'Popular'} stamp={pct ? `${pct}% off` : undefined} tone="flame" />}
      {fresh && <SideTile product={fresh} label="Just in" tone="navy" />}
    </section>
  );
}

/* ------------------------------------------------------------ Categories */

export type CategoryTile = { name: string; slug: string; image?: string };

/** One row of category photos, swipeable on phones. */
export function CategoryStrip({ categories }: { categories: CategoryTile[] }) {
  if (!categories.length) return null;
  return (
    <section className="container pt-12">
      <SectionHeading title="Shop by category" action={<ViewAll to="/categories">All categories</ViewAll>} />
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:grid lg:grid-cols-8 lg:overflow-visible">
        {categories.slice(0, 8).map((c) => (
          <li key={c.slug} className="w-[30%] shrink-0 snap-start sm:w-[22%] lg:w-auto">
            <Link to={`/collections/${c.slug}`} prefetch="intent" className="group/cat block focus-visible:outline-none">
              <span className="flex aspect-square items-center justify-center overflow-hidden rounded-card bg-sand-50 p-3 ring-1 ring-sand-200 transition-[box-shadow,background-color] duration-base group-hover/cat:bg-sand-100 group-focus-visible/cat:shadow-focus">
                {c.image && (
                  <img
                    src={`${c.image}?preset=medium&format=webp`}
                    alt=""
                    loading="lazy"
                    className="max-h-full w-auto object-contain mix-blend-multiply transition-transform duration-slow ease-out-expo group-hover/cat:scale-110"
                  />
                )}
              </span>
              <span className="mt-2 block text-center text-small font-semibold text-ink-900 group-hover/cat:text-brand-700">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* --------------------------------------------------------------- Shelves */

export function ProductGrid({ title, products, to }: { title: ReactNode; products: StoreCard[]; to: string }) {
  if (!products.length) return null;
  // Whole rows only: 8, else 4, so no card sits alone on a row.
  const shown = products.slice(0, products.length >= 8 ? 8 : products.length >= 4 ? 4 : products.length);
  return (
    <section className="container pt-16">
      <SectionHeading title={title} action={<ViewAll to={to} />} />
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((p, i) => (
          <StoreProductCard key={p.href} product={p} priority={i < 4} />
        ))}
      </div>
    </section>
  );
}

/** Horizontal snap rail; the arrows dim when there is nothing more to scroll. */
export function ProductRail({
  title,
  products,
  to,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  products: StoreCard[];
  to?: string;
  className?: string;
}) {
  const rail = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const update = () => {
    const el = rail.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(() => {
    const frame = requestAnimationFrame(update);
    const observer = new ResizeObserver(update);
    if (rail.current) observer.observe(rail.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [products.length]);
  if (!products.length) return null;
  const scroll = (d: number) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <section className={cn('pt-16', className)}>
      <div className="container">
        <SectionHeading
          title={title}
          action={
            <div className="flex items-center gap-3">
              {to && <ViewAll to={to} />}
              <div className="hidden items-center gap-1.5 sm:flex">
                {[
                  [-1, ArrowLeft, 'Scroll back', edges.start],
                  [1, ArrowRight, 'Scroll forward', edges.end],
                ].map(([d, Icon, label, disabled]) => {
                  const I = Icon as typeof ArrowLeft;
                  return (
                    <button
                      key={label as string}
                      type="button"
                      aria-label={label as string}
                      disabled={disabled as boolean}
                      onClick={() => scroll(d as number)}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-900 transition-[opacity,transform,background-color] duration-fast hover:bg-ink-50 active:scale-90 disabled:opacity-35"
                    >
                      <I className="h-4 w-4" />
                    </button>
                  );
                })}
              </div>
            </div>
          }
        />
        <ul
          ref={rail}
          onScroll={update}
          className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
        >
          {products.map((p) => (
            <li key={p.href} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]">
              <StoreProductCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Brands */

export type BrandTile = { id: string; name: string; count: number; logo?: string | null };

export function BrandGrid({ brands }: { brands: BrandTile[] }) {
  if (brands.length < 4) return null;
  return (
    <section className="container pt-16">
      <SectionHeading title="Shop by brand" />
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-card bg-ink-200 ring-1 ring-ink-200 sm:grid-cols-3 lg:grid-cols-6">
        {brands.slice(0, 12).map((b) => (
          <li key={b.id}>
            <Link
              to={`/search?fvid=${b.id}`}
              prefetch="intent"
              className="group/brand flex h-28 flex-col items-center justify-center gap-1 bg-white transition-colors duration-base hover:bg-sand-50"
            >
              {b.logo ? (
                <img
                  src={`${b.logo}?preset=small&format=webp`}
                  alt={b.name}
                  loading="lazy"
                  className="h-9 w-auto max-w-[120px] object-contain transition-transform duration-base group-hover/brand:scale-105"
                />
              ) : (
                <span className="font-display text-title-lg text-ink-900 group-hover/brand:text-brand-700">{b.name}</span>
              )}
              <span className="mt-0.5 text-small text-ink-500">
                {b.count} product{b.count === 1 ? '' : 's'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------------- Services */

export function Services() {
  const items = [
    { to: '/itsolutions', icon: ServerCog, title: 'IT Solutions', text: 'Websites, apps and IT support for your business.' },
    { to: '/techmandu-for-business', icon: Building2, title: 'TechMandu for Business', text: 'Bulk pricing and VAT invoices for teams.' },
    { to: '/tech-coins', icon: Coins, title: 'Tech Coins', text: 'Every order earns coins you can spend on the next one.' },
  ];
  return (
    <section className="container pt-16">
      <SectionHeading title="More from TechMandu" />
      <ul className="grid gap-3 md:grid-cols-3">
        {items.map(({ to, icon: Icon, title, text }) => (
          <li key={to}>
            <Link
              to={to}
              prefetch="intent"
              className="group/svc flex h-full items-start gap-4 rounded-card border border-ink-200 bg-white p-5 transition-[border-color,background-color] duration-base hover:border-ink-300 hover:bg-sand-50"
            >
              <Icon className="mt-0.5 h-6 w-6 shrink-0 text-flame-600" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-title text-ink-950">{title}</span>
                <span className="mt-0.5 block text-body text-ink-600">{text}</span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-ink-400 transition-[transform,color] duration-base group-hover/svc:translate-x-0.5 group-hover/svc:text-ink-900" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------ Store facts */

export function StoreFacts() {
  const facts = [
    ['Genuine products', 'Original stock with warranty.'],
    ['Delivery across Nepal', 'Inside the valley and beyond.'],
    ['Khalti or card', 'Visa, Mastercard, Apple Pay and Google Pay.'],
    ['Based in Kathmandu', 'Call or message our team.'],
  ];
  return (
    <section aria-label="About the store" className="-mb-24 mt-20 border-t border-ink-200 bg-sand-50">
      <dl className="container grid grid-cols-2 gap-x-6 gap-y-6 py-10 lg:grid-cols-4">
        {facts.map(([title, text]) => (
          <div key={title}>
            <dt className="text-body font-semibold text-ink-950">{title}</dt>
            <dd className="mt-0.5 text-small text-ink-600">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
