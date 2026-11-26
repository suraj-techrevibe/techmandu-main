import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Coins,
  Headphones,
  ServerCog,
  Truck,
  Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Badge, Button, Price, Tabs } from '~/components/ds';
import { cn } from '~/lib/utils';
import { PaymentMarks } from './payment-marks';
import { StoreProductCard, type StoreCard } from './store-product';

/* --------------------------------------------------------------- Section */

export function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-micro uppercase text-flame-600">{eyebrow}</p>}
        <h2 className="mt-1.5 font-display text-display-lg text-ink-950">{title}</h2>
      </div>
      {action}
    </div>
  );
}

function SeeAll({ to, children = 'See all' }: { to: string; children?: ReactNode }) {
  return (
    <Link
      to={to}
      prefetch="intent"
      className="group/see inline-flex items-center gap-1.5 rounded-full px-1 text-body font-semibold text-brand-700 hover:text-brand-900"
    >
      {children}
      <ArrowRight className="h-4 w-4 transition-transform duration-base ease-out-expo group-hover/see:translate-x-1" />
    </Link>
  );
}

/* ------------------------------------------------------------------ Hero */

const SPOTLIGHT_MS = 6000;

/**
 * A deck of real featured products. The front card rotates every 6s (paused
 * while hovered or focused); the cards behind fan out for depth.
 */
function Spotlight({ products }: { products: StoreCard[] }) {
  const deck = products.filter((p) => p.images.length).slice(0, 4);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || deck.length < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % deck.length), SPOTLIGHT_MS);
    return () => clearTimeout(t);
  }, [index, paused, deck.length]);
  if (!deck.length) return null;
  const go = (d: number) => setIndex((i) => (i + d + deck.length) % deck.length);
  const current = deck[index];

  return (
    <div
      className="relative mx-auto w-full max-w-[340px] sm:max-w-[440px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative aspect-[4/5]">
        {deck.map((p, i) => {
          const pos = (i - index + deck.length) % deck.length; // 0 = front
          return (
            <Link
              key={p.href}
              to={p.href!}
              prefetch="intent"
              tabIndex={pos === 0 ? 0 : -1}
              aria-hidden={pos !== 0}
              className={cn(
                'group absolute inset-0 flex flex-col overflow-hidden rounded-sheet bg-white p-6 shadow-e4 transition-[transform,opacity] duration-slower ease-out-expo',
                pos === 0 ? 'z-30' : pos === 1 ? 'z-20' : 'z-10',
                pos > 2 && 'opacity-0',
              )}
              style={{
                transform:
                  pos === 0
                    ? 'translate(0,0) rotate(0deg)'
                    : `translate(${pos * 22}px, ${-pos * 14}px) rotate(${pos * 4}deg) scale(${1 - pos * 0.05})`,
              }}
            >
              <div className="flex items-center justify-between">
                <Badge tone={p.compareAt ? 'sale' : 'brand'} size="sm">
                  {p.compareAt ? 'On sale' : 'Featured'}
                </Badge>
                <span className="ds-tabular text-small text-ink-400">
                  {String(i + 1).padStart(2, '0')}/{String(deck.length).padStart(2, '0')}
                </span>
              </div>
              <div className="relative flex flex-1 items-center justify-center py-4">
                <span className="absolute inset-x-8 bottom-6 h-8 rounded-[50%] bg-ink-950/10 blur-xl" aria-hidden="true" />
                <img
                  src={p.images[0]}
                  alt={p.name}
                  className={cn(
                    'relative max-h-[190px] w-auto object-contain mix-blend-multiply sm:max-h-[260px] transition-transform duration-slower ease-out-expo',
                    pos === 0 ? 'scale-100' : 'scale-90',
                  )}
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
              </div>
              <p className="line-clamp-2 text-title text-ink-950">{p.name}</p>
              <div className="mt-2 flex items-center justify-between">
                <Price amount={p.price} compareAt={p.compareAt} currency={p.currency} size="md" />
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-700 text-white transition-transform duration-base group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {deck.length > 1 && (
        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Spotlight">
            {deck.map((p, i) => (
              <button
                key={p.href}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show ${p.name}`}
                onClick={() => setIndex(i)}
                className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/15"
              >
                {i === index && (
                  <span
                    key={`${index}-${paused}`}
                    className="absolute inset-y-0 left-0 rounded-full bg-flame-500"
                    style={{ animation: paused ? 'none' : `spotlight-progress ${SPOTLIGHT_MS}ms linear forwards`, width: paused ? '100%' : undefined }}
                  />
                )}
                {i < index && <span className="absolute inset-0 rounded-full bg-white/50" />}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {[
              [-1, ArrowLeft, 'Previous'],
              [1, ArrowRight, 'Next'],
            ].map(([d, Icon, label]) => {
              const I = Icon as typeof ArrowLeft;
              return (
                <button
                  key={label as string}
                  type="button"
                  aria-label={`${label} product`}
                  onClick={() => go(d as number)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-[background-color,transform] duration-fast hover:bg-white/10 active:scale-90"
                >
                  <I className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        </div>
      )}
      <style>{`@keyframes spotlight-progress { from { width: 0 } to { width: 100% } }`}</style>
      <p className="sr-only" aria-live="polite">
        Showing {current.name}
      </p>
    </div>
  );
}

export function Hero({ spotlight }: { spotlight: StoreCard[] }) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-950 text-white">
      {/* Circuit grid + glows */}
      <svg className="absolute inset-0 -z-10 h-full w-full opacity-[0.08]" aria-hidden="true">
        <defs>
          <pattern id="hero-grid" width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M44 0H0v44" fill="none" stroke="white" strokeWidth="1" />
            <circle cx="0" cy="0" r="1.6" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-grid)" />
      </svg>
      <div className="absolute -right-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full bg-flame-600/25 blur-[120px]" aria-hidden="true" />
      <div className="absolute -bottom-48 -left-24 -z-10 h-[460px] w-[460px] rounded-full bg-brand-500/30 blur-[120px]" aria-hidden="true" />

      <div className="container grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-24">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1 pl-1 pr-3 text-small text-brand-100 backdrop-blur">
            <span className="rounded-full bg-flame-600 px-2 py-0.5 text-[11px] font-semibold text-white">Earn</span>
            Tech Coins on every order
          </span>
          <h1 className="mt-6 font-display text-display-2xl">
            Genuine tech,
            <br />
            <span className="relative inline-block">
              delivered
              <svg viewBox="0 0 300 16" className="absolute -bottom-2 left-0 h-3 w-full" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M2 11 C 80 3, 160 3, 298 9"
                  fill="none"
                  className="stroke-flame-500"
                  strokeWidth="5"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray="100"
                  style={{ animation: 'hero-underline 900ms 400ms cubic-bezier(0.16,1,0.3,1) both' }}
                />
              </svg>
            </span>{' '}
            to your door.
          </h1>
          <p className="mt-6 max-w-lg text-body-lg text-brand-100">
            Phones, laptops and accessories from brands you trust, backed by warranty and a team in Kathmandu that actually answers.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="flame">
              <Link to="/search" prefetch="intent">
                Shop all products
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/20 bg-white/5 text-white shadow-none hover:border-white/40 hover:bg-white/10">
              <Link to="/categories" prefetch="intent">Browse categories</Link>
            </Button>
          </div>
          <div className="mt-12 max-w-lg border-t border-white/10 pt-6">
            <p className="mb-3 text-small text-brand-200">Pay your way</p>
            <PaymentMarks size="sm" />
          </div>
        </div>
        <Spotlight products={spotlight} />
      </div>
      <style>{`@keyframes hero-underline { from { stroke-dashoffset: 100 } to { stroke-dashoffset: 0 } }`}</style>
    </section>
  );
}

/* ----------------------------------------------------------- Trust strip */

export function TrustStrip() {
  const items = [
    [BadgeCheck, 'Genuine products', 'Original stock with warranty'],
    [Truck, 'Delivery across Nepal', 'Inside the valley and beyond'],
    [Wallet, 'Pay your way', 'Khalti, cards, Apple Pay or Google Pay'],
    [Headphones, 'Real support', 'People in Kathmandu, not bots'],
  ] as const;
  return (
    <section aria-label="Why TechMandu" className="border-b border-ink-100 bg-white">
      {/* Phones swipe through one row; wider screens show all four. */}
      <ul className="container flex snap-x snap-mandatory gap-6 overflow-x-auto py-6 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:py-8">
        {items.map(([Icon, title, text]) => (
          <li key={title} className="group/trust flex min-w-[240px] shrink-0 snap-start items-center gap-4 lg:min-w-0">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-brand-50 text-brand-700 transition-[transform,background-color,color] duration-slow ease-spring group-hover/trust:-rotate-6 group-hover/trust:scale-110 group-hover/trust:bg-brand-700 group-hover/trust:text-white">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-body font-semibold text-ink-950">{title}</span>
              <span className="block text-small text-ink-500">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------ Categories */

export type CategoryTile = { name: string; slug: string; image?: string };

const tileTints = ['bg-brand-50', 'bg-flame-50', 'bg-ink-100', 'bg-success-50', 'bg-warning-50', 'bg-brand-100'];

export function CategoryGrid({ categories }: { categories: CategoryTile[] }) {
  if (!categories.length) return null;
  return (
    <section className="container py-20">
      <SectionHeading eyebrow="Shop by category" title="What are you looking for?" action={<SeeAll to="/categories">All categories</SeeAll>} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        {categories.slice(0, 6).map((c, i) => (
          <li key={c.slug}>
            <Link
              to={`/collections/${c.slug}`}
              prefetch="intent"
              className={cn(
                'group/cat relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-card p-4 transition-[transform,box-shadow] duration-slow ease-out-expo hover:-translate-y-1 hover:shadow-e3 focus-visible:outline-none focus-visible:shadow-focus',
                tileTints[i % tileTints.length],
              )}
            >
              <span className="relative z-10 text-body font-semibold text-ink-950">{c.name}</span>
              {c.image && (
                <img
                  src={`${c.image}?preset=medium&format=webp`}
                  alt=""
                  loading="lazy"
                  className="absolute inset-x-4 bottom-10 mx-auto max-h-[58%] w-auto object-contain mix-blend-multiply transition-transform duration-slower ease-out-expo group-hover/cat:-rotate-3 group-hover/cat:scale-110"
                />
              )}
              <span className="relative z-10 flex h-8 w-8 items-center justify-center self-end rounded-full bg-white text-ink-900 shadow-e1 transition-[background-color,color,transform] duration-base ease-out-expo group-hover/cat:bg-ink-950 group-hover/cat:text-white">
                <ArrowRight className="h-4 w-4 -rotate-45 transition-transform duration-base group-hover/cat:rotate-0" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* --------------------------------------------------------- Product tabs */

export function ProductTabs({
  shelves,
}: {
  shelves: { value: string; label: string; products: StoreCard[]; to: string }[];
}) {
  const available = shelves.filter((s) => s.products.length);
  if (!available.length) return null;
  return (
    <section className="container py-4">
      <SectionHeading eyebrow="Picked for you" title="Shop the good stuff" />
      <Tabs
        defaultValue={available[0].value}
        tabs={available.map((s) => ({
          value: s.value,
          label: s.label,
          content: (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
                {/* Whole rows only: 8, else 4, so no card sits alone on a row. */}
                {s.products.slice(0, s.products.length >= 8 ? 8 : s.products.length >= 4 ? 4 : s.products.length).map((p, i) => (
                  <StoreProductCard key={p.href} product={p} priority={i < 4} />
                ))}
              </div>
              <div className="mt-10 flex justify-center">
                <Button asChild variant="outline" size="lg">
                  <Link to={s.to} prefetch="intent">
                    View all {s.label.toLowerCase()}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </>
          ),
        }))}
      />
    </section>
  );
}

/* ---------------------------------------------------------- Deals rail */

/** Horizontal snap rail; the arrows dim when there is nothing more to scroll. */
export function ProductRail({
  eyebrow,
  title,
  products,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  products: StoreCard[];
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
    <section className={cn('py-20', className)}>
      <div className="container">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          action={
            <div className="flex items-center gap-2">
              {[
                [-1, ArrowLeft, 'Previous deals', edges.start],
                [1, ArrowRight, 'More deals', edges.end],
              ].map(([d, Icon, label, disabled]) => {
                const I = Icon as typeof ArrowLeft;
                return (
                  <button
                    key={label as string}
                    type="button"
                    aria-label={label as string}
                    disabled={disabled as boolean}
                    onClick={() => scroll(d as number)}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-900 shadow-e1 transition-[opacity,transform,background-color] duration-fast hover:bg-ink-50 active:scale-90 disabled:opacity-35"
                  >
                    <I className="h-5 w-5" />
                  </button>
                );
              })}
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

export function DealsRail({ products }: { products: StoreCard[] }) {
  return (
    <ProductRail
      eyebrow="Deals"
      title={
        <>
          Real discounts, <span className="text-flame-600">no countdown tricks</span>
        </>
      }
      products={products}
      className="bg-gradient-to-b from-flame-50/70 to-white"
    />
  );
}

/* --------------------------------------------------------------- Promos */

export function Promos() {
  return (
    <section className="container grid gap-4 py-20 lg:grid-cols-3">
      <Link
        to="/itsolutions"
        className="group/promo relative isolate flex min-h-[300px] flex-col justify-between overflow-hidden rounded-sheet bg-brand-950 p-8 text-white lg:col-span-2"
      >
        <svg className="absolute inset-0 -z-10 h-full w-full opacity-[0.08]" aria-hidden="true">
          <defs>
            <pattern id="promo-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="white" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#promo-grid)" />
        </svg>
        <div className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-500/40 blur-[90px] transition-transform duration-slower ease-out-expo group-hover/promo:scale-125" aria-hidden="true" />
        <ServerCog className="h-10 w-10 text-flame-400 transition-transform duration-slower ease-spring group-hover/promo:rotate-90" aria-hidden="true" />
        <div>
          <p className="text-micro uppercase text-brand-300">IT Solutions</p>
          <h3 className="mt-2 max-w-md font-display text-display-lg">Websites, apps and IT support for your business.</h3>
          <span className="mt-6 inline-flex items-center gap-2 text-body font-semibold text-white">
            Talk to our team
            <ArrowRight className="h-4 w-4 transition-transform duration-base group-hover/promo:translate-x-1" />
          </span>
        </div>
      </Link>
      <div className="grid gap-4">
        <Link
          to="/tech-coins"
          className="group/coins relative isolate flex flex-col justify-between gap-6 overflow-hidden rounded-sheet bg-gradient-to-br from-flame-500 to-flame-700 p-7 text-white"
        >
          <Coins className="h-9 w-9 transition-transform duration-slower ease-spring group-hover/coins:-translate-y-1 group-hover/coins:rotate-12" aria-hidden="true" />
          <div>
            <h3 className="font-display text-title-lg">Earn Tech Coins</h3>
            <p className="mt-1 text-small text-flame-100">Every order earns coins you can spend on the next one.</p>
          </div>
        </Link>
        <Link
          to="/techmandu-for-business"
          className="group/biz flex flex-col justify-between gap-6 rounded-sheet border border-ink-200 bg-white p-7 transition-[box-shadow,border-color] duration-slow hover:border-ink-300 hover:shadow-e2"
        >
          <Building2 className="h-9 w-9 text-brand-700" aria-hidden="true" />
          <div>
            <h3 className="font-display text-title-lg text-ink-950">Buying for a team?</h3>
            <p className="mt-1 text-small text-ink-500">Bulk pricing and VAT invoices with TechMandu for Business.</p>
          </div>
        </Link>
      </div>
    </section>
  );
}
