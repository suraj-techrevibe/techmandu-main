import { ArrowLeftRight, BadgeCheck, Check, ChevronLeft, ChevronRight, Expand, Heart, PlayCircle, Share2, ShieldCheck, TicketPercent, Truck, X, Zap } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { Link, useFetcher, useNavigate, useOutletContext } from 'react-router';
import { toast } from 'sonner';
import { AddToCartButton, Badge, Button, Price, QuantityStepper, StockIndicator, Tabs, formatMoney } from '~/components/ds';
import { PLACEHOLDER_IMAGE } from '~/constants';
import type { DetailedProductFragment } from '~/generated/graphql';
import type { ProductPromotion } from '~/providers/products/products';
import { promotedPrice } from './store-product';
import { cn } from '~/lib/utils';
import type { OutletContext } from '~/types';
import { useCompare } from '~/utils/use-compare';
import { useRootLoader } from '~/utils/use-root-loader';
import { PaymentMarks } from './payment-marks';

type Product = DetailedProductFragment;
type Variant = Product['variants'][number];

/* ---------------------------------------------------------------- Gallery */

/**
 * Desktop: hover to zoom where the pointer is; thumbnails below.
 * Phones: swipe between photos (scroll snap) with dots.
 */
export function Gallery({ images, name }: { images: string[]; name: string }) {
  const list = images.length ? images : [PLACEHOLDER_IMAGE];
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [viewer, setViewer] = useState(false);
  useEffect(() => setIndex(0), [images.join()]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Phones: swipeable */}
      <div className="relative md:hidden">
        <div
          ref={rail}
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="-mx-2 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
        >
          {list.map((src, i) => (
            <div key={src + i} className="aspect-square w-full shrink-0 snap-center px-2">
              <button
                type="button"
                onClick={() => setViewer(true)}
                aria-label={`Open photo ${i + 1} full screen`}
                className="flex h-full w-full items-center justify-center rounded-sheet bg-ink-50 p-6"
              >
                <img src={`${src}?preset=large&format=webp`} alt={i === 0 ? name : ''} className="max-h-full w-auto object-contain mix-blend-multiply" loading={i === 0 ? 'eager' : 'lazy'} />
              </button>
            </div>
          ))}
        </div>
        {list.length > 1 && (
          <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
            {list.map((_, i) => (
              <span key={i} className={cn('h-1.5 rounded-full transition-all duration-slow ease-out-expo', i === index ? 'w-5 bg-brand-700' : 'w-1.5 bg-ink-300')} />
            ))}
          </div>
        )}
      </div>

      {/* Desktop: zoom + thumbnails */}
      <div
        className="group/stage relative hidden aspect-square cursor-zoom-in overflow-hidden rounded-sheet bg-ink-50 md:block"
        onPointerMove={onMove}
        onPointerLeave={() => setZoom(null)}
        onClick={() => setViewer(true)}
        role="button"
        tabIndex={0}
        aria-label="Open photos full screen"
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setViewer(true))}
      >
        <span className="pointer-events-none absolute right-4 top-4 z-10 flex h-10 items-center gap-2 rounded-full bg-white/90 px-3.5 text-small font-semibold text-ink-800 opacity-0 shadow-e2 ring-1 ring-ink-100 backdrop-blur transition-opacity duration-base group-hover/stage:opacity-100">
          <Expand className="h-4 w-4" aria-hidden="true" />
          View full screen
        </span>
        {list.map((src, i) => (
          <img
            key={src + i}
            src={`${src}?preset=large&format=webp`}
            alt={i === index ? name : ''}
            aria-hidden={i !== index}
            loading={i === 0 ? 'eager' : 'lazy'}
            className={cn(
              'absolute inset-0 h-full w-full object-contain p-10 mix-blend-multiply transition-[opacity,transform] duration-slow ease-out-expo',
              i === index ? 'opacity-100' : 'opacity-0',
            )}
            style={i === index && zoom ? { transform: 'scale(1.9)', transformOrigin: `${zoom.x}% ${zoom.y}%`, transitionProperty: 'opacity' } : undefined}
          />
        ))}
      </div>
      {list.length > 1 && (
        <div className="hidden gap-3 md:flex" role="tablist" aria-label="Product photos">
          {list.slice(0, 6).map((src, i) => (
            <button
              key={src + i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Photo ${i + 1}`}
              onClick={() => setIndex(i)}
              onMouseEnter={() => setIndex(i)}
              className={cn(
                'h-20 w-20 overflow-hidden rounded-[14px] bg-ink-50 p-2 transition-[box-shadow,transform] duration-base ease-out-expo hover:-translate-y-0.5',
                i === index ? 'shadow-[0_0_0_2px_theme(colors.brand.700)]' : 'shadow-[0_0_0_1px_theme(colors.ink.200)]',
              )}
            >
              <img src={`${src}?preset=thumb&format=webp`} alt="" className="h-full w-full object-contain mix-blend-multiply" />
            </button>
          ))}
        </div>
      )}
      <Lightbox images={list} name={name} open={viewer} start={index} onOpenChange={setViewer} />
    </div>
  );
}

/* --------------------------------------------------------------- Lightbox */

/**
 * Full-screen photo viewer. Swipe (or arrows / ← →) between photos; click or
 * tap a photo to zoom in where you pointed, move to pan, click again to zoom
 * out. White stage, because product shots are shot on white.
 */
function Lightbox({
  images,
  name,
  open,
  start,
  onOpenChange,
}: {
  images: string[];
  name: string;
  open: boolean;
  start: number;
  onOpenChange: (open: boolean) => void;
}) {
  const [index, setIndex] = useState(start);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);

  // Jump (without animation) to the photo that was clicked.
  useEffect(() => {
    if (!open) return;
    setIndex(start);
    setZoom(null);
    const id = requestAnimationFrame(() => {
      const el = rail.current;
      if (el) el.scrollTo({ left: start * el.clientWidth, behavior: 'instant' as ScrollBehavior });
    });
    return () => cancelAnimationFrame(id);
  }, [open, start]);

  useEffect(() => {
    thumbs.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [index]);

  const go = (i: number) => {
    const el = rail.current;
    if (!el) return;
    const next = (i + images.length) % images.length;
    setZoom(null);
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
  };

  const toggleZoom = (e: React.MouseEvent<HTMLElement>) => {
    if (zoom) return setZoom(null);
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const pan = (e: React.PointerEvent<HTMLElement>) => {
    if (!zoom) return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  const arrow =
    'absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink-900 shadow-e3 ring-1 ring-ink-100 transition-[transform,background-color] duration-fast ease-out-expo hover:bg-ink-50 active:scale-95 focus-visible:outline-none focus-visible:shadow-focus md:flex';

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-white data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in" />
        <Dialog.Content
          className="fixed inset-0 z-[81] flex flex-col font-text text-ink-900 outline-none data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(index + 1);
            if (e.key === 'ArrowLeft') go(index - 1);
          }}
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">{name} photos</Dialog.Title>

          <div className="flex h-16 shrink-0 items-center gap-4 px-4 pt-[env(safe-area-inset-top)] sm:px-6">
            <p className="ds-tabular text-small font-semibold text-ink-500">
              {index + 1} / {images.length}
            </p>
            <p className="min-w-0 flex-1 truncate text-center text-small font-medium text-ink-700">{name}</p>
            <Dialog.Close
              aria-label="Close photos"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-100 text-ink-900 transition-[background-color,transform] duration-fast hover:bg-ink-200 active:scale-95 focus-visible:outline-none focus-visible:shadow-focus"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>

          <div className="relative min-h-0 flex-1">
            <div
              ref={rail}
              onScroll={(e) => {
                const i = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
                if (i !== index) {
                  setIndex(i);
                  setZoom(null);
                }
              }}
              className={cn('flex h-full snap-x snap-mandatory [scrollbar-width:none]', zoom ? 'overflow-hidden' : 'overflow-x-auto')}
            >
              {images.map((src, i) => (
                <div key={src + i} className="flex h-full w-full shrink-0 snap-center items-center justify-center overflow-hidden px-4 sm:px-20">
                  <img
                    src={`${src}?format=webp`}
                    alt={i === index ? name : ''}
                    loading={Math.abs(i - start) <= 1 ? 'eager' : 'lazy'}
                    draggable={false}
                    onClick={toggleZoom}
                    onPointerMove={pan}
                    className={cn(
                      'max-h-full max-w-full select-none object-contain transition-transform duration-slow ease-out-expo',
                      i === index && zoom ? 'scale-[2.2] cursor-zoom-out' : 'cursor-zoom-in',
                    )}
                    style={i === index && zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
                  />
                </div>
              ))}
            </div>
            {images.length > 1 && (
              <>
                <button type="button" aria-label="Previous photo" onClick={() => go(index - 1)} className={cn(arrow, 'left-6')}>
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" aria-label="Next photo" onClick={() => go(index + 1)} className={cn(arrow, 'right-6')}>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div
              ref={thumbs}
              className="flex shrink-0 justify-start gap-2 overflow-x-auto px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 [scrollbar-width:none] sm:justify-center"
            >
              {images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  aria-label={`Photo ${i + 1}`}
                  aria-current={i === index}
                  onClick={() => go(i)}
                  className={cn(
                    'h-16 w-16 shrink-0 overflow-hidden rounded-[12px] bg-ink-50 p-1.5 transition-[box-shadow,opacity] duration-base',
                    i === index ? 'shadow-[0_0_0_2px_theme(colors.brand.700)]' : 'opacity-60 shadow-[0_0_0_1px_theme(colors.ink.200)] hover:opacity-100',
                  )}
                >
                  <img src={`${src}?preset=thumb&format=webp`} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                </button>
              ))}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* --------------------------------------------------------------- Options */

/** Pill options; combinations that don't exist are disabled and struck through. */
function OptionPicker({ product, variant, onSelect }: { product: Product; variant: Variant; onSelect: (v: Variant) => void }) {
  if (product.optionGroups.length === 0 || product.variants.length < 2) return null;
  const selected = Object.fromEntries(variant.options.map((o) => [o.groupId, o.id]));
  const find = (groupId: string, optionId: string) =>
    product.variants.find((v) => v.options.every((o) => (o.groupId === groupId ? o.id === optionId : selected[o.groupId] === o.id))) ??
    product.variants.find((v) => v.options.some((o) => o.id === optionId));
  return (
    <div className="grid gap-5">
      {product.optionGroups.map((g) => (
        <div key={g.id}>
          <p className="mb-2.5 text-small font-medium text-ink-600">
            {g.name}: <span className="font-semibold text-ink-950">{g.options.find((o) => o.id === selected[g.id])?.name}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {g.options.map((o) => {
              const match = product.variants.find((v) => v.options.every((vo) => (vo.groupId === g.id ? vo.id === o.id : selected[vo.groupId] === vo.id)));
              const isSelected = selected[g.id] === o.id;
              const out = match?.stockLevel === 'OUT_OF_STOCK';
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    const v = find(g.id, o.id);
                    if (v) onSelect(v);
                  }}
                  className={cn(
                    'relative h-11 rounded-control border px-4 text-small font-semibold transition-[border-color,background-color,color,box-shadow,transform] duration-base ease-out-expo active:scale-95',
                    isSelected
                      ? 'border-brand-700 bg-brand-50 text-brand-800 shadow-[0_0_0_1px_theme(colors.brand.700)]'
                      : 'border-ink-200 bg-white text-ink-800 hover:border-ink-400',
                    (!match || out) && !isSelected && 'text-ink-400 line-through decoration-ink-300',
                  )}
                >
                  {o.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- Buy now */

/**
 * Buy now goes straight to checkout. If the cart holds other items, ask
 * first: check out just this one (the others are removed) or everything.
 */
function useBuyNow(variant: Variant) {
  const { activeOrderFetcher, activeOrder } = useOutletContext<OutletContext>();
  const [pending, setPending] = useState<number | null>(null);
  const others = (activeOrder?.lines ?? []).filter((l) => l.productVariant.id !== variant.id);
  const otherCount = others.reduce((n, l) => n + l.quantity, 0);
  const loading = activeOrderFetcher.state !== 'idle' && activeOrderFetcher.formData?.get('action') === 'addItemToOrderAndCheckout';

  const submit = (quantity: number, only: boolean) => {
    setPending(null);
    activeOrderFetcher.submit(
      { action: 'addItemToOrderAndCheckout', variantId: variant.id, quantity: String(quantity), ...(only ? { only: '1' } : {}) },
      { method: 'post', action: '/api/active-order' },
    );
  };
  const buy = (quantity: number) => (others.length ? setPending(quantity) : submit(quantity, false));

  const dialog = (
    <Dialog.Root open={pending !== null} onOpenChange={(o) => !o && setPending(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-ink-950/40 backdrop-blur-[2px] data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[81] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-card bg-white p-6 font-text text-ink-900 shadow-e4 focus-visible:outline-none data-[state=open]:animate-overlay-in">
          <Dialog.Title className="font-display text-title-lg text-ink-950">Check out only this item?</Dialog.Title>
          <Dialog.Description className="mt-2 text-body text-ink-600">
            Your cart has {otherCount} other {otherCount === 1 ? 'item' : 'items'}. Buy only this one and they'll be removed from your
            cart, or check out everything together.
          </Dialog.Description>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Button variant="flame" size="lg" block onClick={() => pending !== null && submit(pending, true)}>
              Buy only this
            </Button>
            <Button variant="outline" size="lg" block onClick={() => pending !== null && submit(pending, false)}>
              Check out all
            </Button>
          </div>
          <Dialog.Close className="mt-3 w-full rounded-control py-2 text-small font-medium text-ink-500 hover:text-ink-900">Cancel</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
  return { buy, loading, dialog };
}

/* ---------------------------------------------------------------- Buy box */

function finalPrice(v: Variant) {
  const base = v.priceWithTax;
  const c = v.prices?.[0]?.customFields;
  if (c?.discountPrice) return { price: Math.max(0, base - c.discountPrice), base };
  if (c?.discountPercentage) return { price: Math.round(base * (1 - c.discountPercentage / 100)), base };
  return { price: base, base };
}

export function BuyBox({
  product,
  variant,
  promotions = [],
  onVariant,
}: {
  product: Product;
  variant: Variant;
  promotions?: ProductPromotion[];
  onVariant: (v: Variant) => void;
}) {
  const { activeOrderFetcher, activeOrder } = useOutletContext<OutletContext>();
  const signedIn = !!useRootLoader().activeCustomer?.activeCustomer?.id;
  const navigate = useNavigate();
  const wishlist = useFetcher();
  const { addItem, removeItem, isInCompare } = useCompare();
  const [qty, setQty] = useState(1);
  const [saved, setSaved] = useState(!!variant.isInWishlist);
  useEffect(() => setSaved(!!variant.isInWishlist), [variant.id, variant.isInWishlist]);

  const line = activeOrder?.lines?.find((l) => l.productVariant.id === variant.id);
  const out = variant.stockLevel === 'OUT_OF_STOCK';
  const listed = finalPrice(variant);
  // A promotion every shopper gets is part of the price, Amazon / Flipkart style.
  const promo = useRootLoader().promoted?.[variant.id];
  const price = promotedPrice(listed.price, promo?.percent);
  const base = listed.base;
  // Offers not already in the price (conditions, order-wide, free delivery…).
  const offers = promotions.filter(
    (p) => p.variantIds.includes(variant.id) && !(promo && !p.orderWide && promo.name.split(' + ').includes(p.name)),
  );
  const currency = variant.currencyCode;
  const brand = product.facetValues.find((f) => f.facet.code === 'brand');
  const pinned = (variant.customFields?.specification ?? []).filter((s) => s.isPinned);
  const inCompare = isInCompare(variant.id);
  const buyNow = useBuyNow(variant);

  const add = () =>
    activeOrderFetcher.submit(
      line
        ? { action: 'adjustItem', lineId: line.id, quantity: String(line.quantity + qty) }
        : { action: 'addItemToOrder', variantId: variant.id, quantity: String(qty) },
      { method: 'post', action: '/api/active-order' },
    );

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: product.name, url }).catch(() => undefined);
    } else {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied');
    }
  };

  return (
    <div className="flex flex-col gap-7">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          {brand && (
            <Link to={`/search?fvid=${brand.id}`} className="text-micro uppercase text-flame-600 hover:underline">
              {brand.name}
            </Link>
          )}
          {price < base && <Badge tone="sale" size="sm">Sale</Badge>}
        </div>
        <h1 className="mt-2 font-display text-display-lg text-ink-950">{product.name}</h1>
        {variant.sku && <p className="mt-2 text-small text-ink-400">SKU {variant.sku}</p>}
      </div>

      <div className="flex flex-col gap-3">
        <Price amount={price} compareAt={price < base ? base : undefined} currency={currency} size="xl" />
        {price < base && (
          <p className="text-small font-semibold text-success-700">
            You save {formatMoney(base - price, currency)}
            {promo && <span className="font-normal"> · incl. {promo.name}</span>}
          </p>
        )}
        {offers.length > 0 && (
          <ul className="flex flex-col gap-2" aria-label="Available offers">
            {offers.map((o) => (
              <li key={o.id} className="flex items-start gap-2.5 rounded-control bg-success-50 px-3 py-2.5 text-small text-success-700 ring-1 ring-inset ring-success-100">
                <TicketPercent className="mt-px h-4 w-4 shrink-0 text-success-600" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-ink-950">{o.label}</span>
                  {o.name && o.name !== o.label && <span className="text-success-700"> · {o.name}</span>}
                  <span className="block text-success-700">{o.orderWide ? 'Taken off your order at checkout.' : 'Taken off in your cart.'}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
        <StockIndicator quantity={out ? 0 : variant.stockLevel === 'LOW_STOCK' ? 3 : 99} />
      </div>

      {pinned.length > 0 && (
        <ul className="grid grid-cols-2 gap-2">
          {pinned.slice(0, 4).map((s) => (
            <li key={s.key} className="rounded-control bg-ink-50 px-3 py-2.5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">{s.key}</p>
              <p className="text-small font-semibold text-ink-900">{s.value}</p>
            </li>
          ))}
        </ul>
      )}

      <OptionPicker product={product} variant={variant} onSelect={onVariant} />

      {/* Purchase, the Daraz / Flipkart way: quantity on its own row, then
          Add to cart and Buy now as an equal pair, both solid and the same
          height, so neither looks like an afterthought. */}
      <div className="flex flex-col gap-4">
        {!out && (
          <div className="flex items-center gap-4">
            <span className="text-small font-medium text-ink-600">Quantity</span>
            <QuantityStepper value={qty} onChange={setQty} min={1} max={10} />
          </div>
        )}
        {out ? (
          <AddToCartButton onAdd={add} disabled size="lg" />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <AddToCartButton onAdd={add} size="lg" />
            <Button
              variant="flame"
              size="lg"
              block
              loading={buyNow.loading}
              leadingIcon={<Zap className="h-[18px] w-[18px]" aria-hidden="true" />}
              onClick={() => buyNow.buy(qty)}
            >
              Buy now
            </Button>
          </div>
        )}
        {buyNow.dialog}
        {line && (
          <p className="flex animate-rise items-center gap-1.5 text-small text-ink-600">
            <Check className="h-4 w-4 text-success-600" />
            {line.quantity} already in your cart.
            <Link to="/cart" className="font-semibold text-brand-700 hover:underline">
              View cart
            </Link>
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-y border-ink-100 py-4">
        <Button
          variant="ghost"
          size="sm"
          leadingIcon={<Heart className={cn('h-4 w-4 transition-colors', saved && 'fill-flame-500 text-flame-500')} />}
          loading={wishlist.state !== 'idle'}
          onClick={() => {
            if (!signedIn) return navigate('/sign-in');
            wishlist.submit({ productId: variant.id, isFavourite: saved ? 'true' : 'false' }, { method: 'post', action: '/api/wishlist' });
            setSaved((s) => !s);
          }}
        >
          {saved ? 'Saved' : 'Save'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          leadingIcon={<ArrowLeftRight className={cn('h-4 w-4', inCompare && 'text-brand-700')} />}
          onClick={() => (inCompare ? removeItem(variant.id) : addItem({ productSlug: product.slug, productVariantId: variant.id }))}
        >
          {inCompare ? 'In compare' : 'Compare'}
        </Button>
        <Button variant="ghost" size="sm" leadingIcon={<Share2 className="h-4 w-4" />} onClick={share}>
          Share
        </Button>
      </div>

      <ul className="grid gap-4 rounded-card bg-ink-25 p-5 ring-1 ring-inset ring-ink-100">
        {[
          [Truck, 'Delivery across Nepal', 'Inside the valley and beyond. Cost shown at checkout.'],
          [BadgeCheck, 'Genuine product', 'Original stock with manufacturer warranty.'],
          [ShieldCheck, 'Easy returns', 'See the Returns tab for this product’s policy.'],
        ].map(([Icon, title, text]) => {
          const I = Icon as typeof Truck;
          return (
            <li key={title as string} className="flex gap-3">
              <I className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
              <span>
                <span className="block text-small font-semibold text-ink-900">{title as string}</span>
                <span className="block text-small text-ink-500">{text as string}</span>
              </span>
            </li>
          );
        })}
        <li className="border-t border-ink-100 pt-4">
          <PaymentMarks size="sm" />
        </li>
      </ul>
    </div>
  );
}

/* ------------------------------------------------------- Mobile buy bar */

/** Pinned to the bottom on phones once the main button scrolls away. */
export function MobileBuyBar({ product, variant, watch }: { product: Product; variant: Variant; watch: RefObject<HTMLElement | null> }) {
  const [show, setShow] = useState(false);
  const { activeOrderFetcher } = useOutletContext<OutletContext>();
  const buyNow = useBuyNow(variant);
  useEffect(() => {
    const el = watch.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);
  const out = variant.stockLevel === 'OUT_OF_STOCK';
  return (
    <div
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 font-text shadow-e4 backdrop-blur transition-transform duration-slow ease-out-expo md:hidden',
        show ? 'translate-y-0' : 'translate-y-full',
      )}
    >
      {out ? (
        <AddToCartButton size="lg" disabled onAdd={() => undefined} />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <AddToCartButton
            size="lg"
            onAdd={() => activeOrderFetcher.submit({ action: 'addItemToOrder', variantId: variant.id, quantity: '1' }, { method: 'post', action: '/api/active-order' })}
          />
          <Button
            variant="flame"
            size="lg"
            block
            loading={buyNow.loading}
            onClick={() => buyNow.buy(1)}
          >
            Buy now
          </Button>
        </div>
      )}
      {buyNow.dialog}
    </div>
  );
}

/* --------------------------------------------------------------- Details */

function youtubeId(url?: string | null) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m?.[1] ?? null;
}

export function ProductDetails({ product, variant }: { product: Product; variant: Variant }) {
  const specs = variant.customFields?.specification ?? [];
  const video = youtubeId(product.customFields?.youtubeVideoLink);
  const prose =
    'max-w-3xl text-body-lg leading-relaxed text-ink-700 [&_a]:text-brand-700 [&_a]:underline [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-title-lg [&_h2]:text-ink-950 [&_h3]:mt-6 [&_h3]:text-title [&_h3]:text-ink-950 [&_li]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_strong]:text-ink-950 [&_ul]:list-disc [&_ul]:pl-6';
  const tabs = [
    {
      value: 'overview',
      label: 'Overview',
      content: product.description ? <div className={prose} dangerouslySetInnerHTML={{ __html: product.description }} /> : <p className="text-body text-ink-500">No description yet.</p>,
    },
    ...(specs.length
      ? [
          {
            value: 'specs',
            label: 'Specifications',
            count: specs.length,
            content: (
              <dl className="max-w-3xl divide-y divide-ink-100 overflow-hidden rounded-card ring-1 ring-ink-100">
                {specs.map((s, i) => (
                  <div key={`${s.key ?? ""}-${i}`} className={cn('grid grid-cols-[minmax(120px,0.8fr)_1.2fr] gap-4 px-5 py-3.5', i % 2 === 0 && 'bg-ink-25')}>
                    <dt className="text-small font-medium text-ink-500">{s.key}</dt>
                    <dd className="text-small font-semibold text-ink-900">{s.value}</dd>
                  </div>
                ))}
              </dl>
            ),
          },
        ]
      : []),
    ...(variant.customFields?.return
      ? [{ value: 'returns', label: 'Returns', content: <div className={prose} dangerouslySetInnerHTML={{ __html: variant.customFields.return }} /> }]
      : []),
    ...(video
      ? [
          {
            value: 'video',
            label: (
              <span className="inline-flex items-center gap-1.5">
                <PlayCircle className="h-4 w-4" />
                Video
              </span>
            ),
            content: (
              <div className="aspect-video max-w-3xl overflow-hidden rounded-sheet bg-ink-950">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${video}`}
                  title={`${product.name} video`}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ),
          },
        ]
      : []),
  ];
  return <Tabs defaultValue="overview" tabs={tabs} />;
}

