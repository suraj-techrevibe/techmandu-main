import { cva, type VariantProps } from 'class-variance-authority';
import { Heart, ImageOff, Minus, Plus, ShoppingBag, Star, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigation } from 'react-router';
import { cn } from '~/lib/utils';
import { Spinner } from './spinner';

/* ------------------------------------------------------------------ Badge */

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full font-text font-semibold leading-none whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'bg-ink-100 text-ink-700',
        brand: 'bg-brand-50 text-brand-700',
        sale: 'bg-flame-600 text-white',
        new: 'bg-brand-700 text-white',
        hot: 'bg-flame-600 text-white',
        success: 'bg-success-50 text-success-700',
        warning: 'bg-warning-50 text-warning-700',
        danger: 'bg-danger-50 text-danger-700',
        outline: 'border border-ink-200 bg-white text-ink-700',
      },
      size: {
        sm: 'h-5 px-2 text-[11px]',
        md: 'h-6 px-2.5 text-[12px]',
      },
    },
    defaultVariants: { tone: 'neutral', size: 'md' },
  },
);

export function Badge({
  tone,
  size,
  className,
  children,
  icon,
}: VariantProps<typeof badgeVariants> & { className?: string; children: ReactNode; icon?: ReactNode }) {
  return (
    <span className={cn(badgeVariants({ tone, size }), className)}>
      {icon}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ Price */

/** Formats minor units. NPR uses "Rs." with South Asian grouping (1,29,999). */
export function formatMoney(minor: number, currency: string) {
  const major = minor / 100;
  const whole = Number.isInteger(major);
  if (currency === 'NPR') {
    return `Rs. ${new Intl.NumberFormat('en-IN', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 }).format(major)}`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: whole ? 0 : 2,
  }).format(major);
}

export function Price({
  amount,
  compareAt,
  currency = 'NPR',
  size = 'md',
  showSavings = true,
  className,
}: {
  amount: number;
  /** The original price; shown struck through when higher than `amount`. */
  compareAt?: number;
  currency?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSavings?: boolean;
  className?: string;
}) {
  const onSale = compareAt !== undefined && compareAt > amount;
  const pct = onSale ? Math.round(((compareAt! - amount) / compareAt!) * 100) : 0;
  const sizes = {
    sm: 'text-body',
    md: 'text-title',
    lg: 'text-title-lg',
    xl: 'font-display text-display-lg',
  };
  return (
    <div className={cn('ds-tabular ds-price flex flex-wrap items-baseline gap-x-2 gap-y-1', className)}>
      <span className={cn('font-semibold text-ink-950', sizes[size], onSale && 'text-flame-600')}>
        {formatMoney(amount, currency)}
      </span>
      {onSale && (
        <>
          <s className="text-small text-ink-500 decoration-ink-400">
            <span className="sr-only">Was </span>
            {formatMoney(compareAt!, currency)}
          </s>
          {showSavings && pct >= 1 && (
            <Badge tone="sale" size="sm">
              −{pct}%
            </Badge>
          )}
        </>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- Rating */

export function Rating({
  value,
  count,
  size = 'sm',
  className,
}: {
  value: number;
  count?: number;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const px = size === 'sm' ? 'h-3.5 w-3.5' : 'h-[18px] w-[18px]';
  return (
    <div className={cn('inline-flex items-center gap-1.5', className)}>
      <span className="relative inline-flex" role="img" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
        <span className="flex gap-0.5 text-ink-200">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} className={cn(px, 'fill-current')} strokeWidth={0} />
          ))}
        </span>
        <span className="absolute inset-0 flex gap-0.5 overflow-hidden text-warning-500" style={{ width: `${(value / 5) * 100}%` }}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} className={cn(px, 'shrink-0 fill-current')} strokeWidth={0} />
          ))}
        </span>
      </span>
      <span className="ds-tabular text-small text-ink-600">
        {value.toFixed(1)}
        {count !== undefined && <span className="text-ink-400"> ({count.toLocaleString('en-IN')})</span>}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ Stock */

/** Live dot pulses only when the message is urgent (low stock). */
export function StockIndicator({ quantity, lowAt = 5 }: { quantity: number; lowAt?: number }) {
  const state = quantity <= 0 ? 'out' : quantity <= lowAt ? 'low' : 'in';
  const copy = {
    in: 'In stock, ready to ship',
    low: `Only ${quantity} left`,
    out: 'Out of stock',
  }[state];
  const color = { in: 'bg-success-500', low: 'bg-warning-500', out: 'bg-ink-300' }[state];
  return (
    <span className={cn('inline-flex items-center gap-2 text-small font-medium', state === 'out' ? 'text-ink-500' : state === 'low' ? 'text-warning-700' : 'text-success-700')}>
      <span className="relative flex h-2 w-2">
        {state === 'low' && <span className={cn('absolute inset-0 animate-pulse-ring rounded-full', color)} />}
        <span className={cn('relative h-2 w-2 rounded-full', color)} />
      </span>
      {copy}
    </span>
  );
}

/* ------------------------------------------------------- Quantity stepper */

/**
 * Digits roll in the direction of change (up for +, down for −). Hitting the
 * limit shakes the control and says why, instead of silently disabling.
 */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  pending,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  /** The new quantity is being saved: the number becomes a spinner. */
  pending?: boolean;
}) {
  const [dir, setDir] = useState<'up' | 'down'>('up');
  const [bump, setBump] = useState(0);
  const [limitHit, setLimitHit] = useState<string | null>(null);
  const change = (delta: number) => {
    const next = value + delta;
    if (next > max || next < min) {
      setBump((b) => b + 1);
      setLimitHit(next > max ? `Only ${max} available` : null);
      return;
    }
    setLimitHit(null);
    setDir(delta > 0 ? 'up' : 'down');
    onChange(next);
  };
  const h = size === 'sm' ? 'h-9' : size === 'lg' ? 'h-[52px] rounded-[12px]' : 'h-11';
  const btn = cn(
    'flex aspect-square h-full items-center justify-center rounded-[8px] text-ink-700 transition-[background-color,transform] duration-fast',
    'hover:bg-ink-100 active:scale-90 focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-35',
  );
  return (
    <div className="inline-flex flex-col gap-1">
      <div key={bump} className={cn('inline-flex items-center rounded-control border border-ink-200 bg-white p-0.5', h, bump > 0 && 'animate-shake')}>
        <button type="button" className={btn} onClick={() => change(-1)} aria-label="Decrease quantity" disabled={pending || value <= min}>
          <Minus className="h-4 w-4" />
        </button>
        <span className={cn('ds-tabular relative overflow-hidden text-center font-semibold text-ink-950', size === 'lg' ? 'w-10 text-body-lg' : 'w-9 text-body')} aria-live="polite">
          {pending ? (
            <span className="flex h-full items-center justify-center" role="status" aria-label="Updating quantity">
              <Spinner className="h-4 w-4 text-brand-700" />
            </span>
          ) : (
            <span key={value} className={cn('block', dir === 'up' ? 'animate-roll-up' : 'animate-roll-down')}>
              {value}
            </span>
          )}
        </span>
        <button type="button" className={btn} onClick={() => change(1)} aria-label="Increase quantity" disabled={pending}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {limitHit && <span className="animate-rise text-small text-warning-700">{limitHit}</span>}
    </div>
  );
}

/* --------------------------------------------------------- Add to cart */

type CartState = 'idle' | 'adding' | 'added';

/**
 * idle → adding (spinner) → added (check is drawn, label swaps) → idle.
 * The success state lingers 1.6s: long enough to register, short enough to
 * add another.
 */
export function AddToCartButton({
  onAdd,
  disabled,
  size = 'lg',
  block = true,
  label = 'Add to cart',
  tone = 'solid',
}: {
  onAdd: () => Promise<unknown> | void;
  disabled?: boolean;
  size?: 'md' | 'lg';
  block?: boolean;
  label?: string;
  /** `outline` when it sits beside a stronger primary action (Buy now). */
  tone?: 'solid' | 'outline';
}) {
  const [state, setState] = useState<CartState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const click = async () => {
    if (state !== 'idle') return;
    setState('adding');
    try {
      await onAdd();
      setState('added');
      timer.current = setTimeout(() => setState('idle'), 1600);
    } catch {
      setState('idle');
    }
  };
  return (
    <button
      type="button"
      onClick={click}
      disabled={disabled}
      aria-live="polite"
      className={cn(
        'relative inline-flex select-none items-center justify-center overflow-hidden font-text font-semibold shadow-e1',
        'transition-[transform,background-color,box-shadow] duration-base ease-out-expo active:scale-[0.97]',
        'focus-visible:outline-none focus-visible:shadow-focus disabled:pointer-events-none disabled:bg-ink-300 disabled:shadow-none',
        size === 'lg' ? 'h-[52px] rounded-[12px] px-6 text-body-lg' : 'h-11 rounded-control px-4 text-body',
        block && 'w-full',
        state === 'added'
          ? 'bg-success-600 text-white'
          : tone === 'outline'
            ? 'bg-white text-brand-800 shadow-[inset_0_0_0_1.5px_theme(colors.brand.700)] hover:bg-brand-50 disabled:text-white'
            : 'bg-brand-700 text-white hover:bg-brand-800 hover:shadow-glow-brand',
      )}
    >
      <span key={state} className="inline-flex animate-rise items-center gap-2">
        {state === 'idle' && (
          <>
            <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
            {disabled ? 'Out of stock' : label}
          </>
        )}
        {state === 'adding' && (
          <>
            <Spinner className="h-[18px] w-[18px]" />
            Adding…
          </>
        )}
        {state === 'added' && (
          <>
            <svg viewBox="0 0 14 14" className="h-[18px] w-[18px]" aria-hidden="true">
              <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" className="animate-draw" />
            </svg>
            Added to cart
          </>
        )}
      </span>
    </button>
  );
}

/* ----------------------------------------------------------- Wishlist */

/** Heart pops and throws a ring of sparks on save; un-saving is quiet. */
export function WishlistButton({
  saved,
  onToggle,
  className,
  pending,
}: {
  saved: boolean;
  onToggle: () => void;
  className?: string;
  /** Saving to the server: a spinner rings the heart until it's stored. */
  pending?: boolean;
}) {
  const [burst, setBurst] = useState(0);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-busy={pending || undefined}
      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      onClick={() => {
        if (pending) return;
        if (!saved) setBurst((b) => b + 1);
        onToggle();
      }}
      className={cn(
        'relative flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-e2 backdrop-blur',
        'transition-[transform,background-color] duration-fast ease-out-expo hover:bg-white active:scale-90',
        'focus-visible:outline-none focus-visible:shadow-focus',
        className,
      )}
    >
      <Heart
        key={burst}
        className={cn('h-[18px] w-[18px] transition-colors duration-base', saved ? 'animate-pop fill-flame-500 text-flame-500' : 'text-ink-700')}
        aria-hidden="true"
      />
      {pending && (
        <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full animate-spin text-flame-500 [animation-duration:800ms]" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="28 100" />
        </svg>
      )}
      {burst > 0 && saved && (
        <span key={`b${burst}`} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
          {Array.from({ length: 8 }, (_, i) => (
            <span
              key={i}
              className={cn('absolute left-0 top-0 h-1.5 w-1.5 animate-burst rounded-full', i % 2 ? 'bg-flame-400' : 'bg-brand-400')}
              style={{ ['--angle' as string]: `${i * 45}deg` }}
            />
          ))}
        </span>
      )}
    </button>
  );
}

/* --------------------------------------------------------- Product card */

export type CardProduct = {
  name: string;
  brand?: string;
  images: string[];
  price: number;
  compareAt?: number;
  currency?: string;
  rating?: number;
  reviews?: number;
  stock?: number;
  badge?: { tone: 'new' | 'sale' | 'hot'; label: string };
  href?: string;
};

/**
 * Hover reveals the second photo and a quick-add bar; on touch devices the
 * quick-add stays visible because there is no hover.
 */
export function ProductCard({
  product,
  onQuickAdd,
  saved: savedProp,
  onToggleSave,
  savePending,
  priority,
}: {
  product: CardProduct;
  onQuickAdd?: () => Promise<unknown> | void;
  /** Controlled wishlist state; omit to let the card manage it locally. */
  saved?: boolean;
  onToggleSave?: () => void;
  /** The wishlist change is being saved. */
  savePending?: boolean;
  /** Load the image eagerly (above-the-fold cards). */
  priority?: boolean;
}) {
  const [savedLocal, setSavedLocal] = useState(false);
  const saved = savedProp ?? savedLocal;
  const toggleSave = onToggleSave ?? (() => setSavedLocal((s) => !s));
  const [primary, secondary] = product.images;
  const out = product.stock !== undefined && product.stock <= 0;
  // The card the visitor tapped acknowledges it while its page loads.
  const navigation = useNavigation();
  const opening = navigation.state === 'loading' && !!product.href && navigation.location?.pathname === product.href.split('?')[0];
  return (
    <article className={cn('group/card relative flex flex-col gap-3 transition-transform duration-base ease-out-expo', opening && 'scale-[0.98]')}>
      <div className="relative aspect-square overflow-hidden rounded-card bg-ink-50">
        {primary ? (
          <img
            src={primary}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            className={cn(
              'absolute inset-0 h-full w-full object-contain p-6 mix-blend-multiply transition-[opacity,transform] duration-slower ease-out-expo',
              'group-hover/card:scale-[1.04]',
              secondary && 'group-hover/card:opacity-0',
              out && 'opacity-60 grayscale',
            )}
          />
        ) : (
          // No photo yet: a quiet placeholder rather than the browser's broken image.
          <span role="img" aria-label={product.name} className="absolute inset-0 flex items-center justify-center text-ink-300">
            <ImageOff className="h-10 w-10" strokeWidth={1.5} aria-hidden="true" />
          </span>
        )}
        {secondary && (
          <img
            src={secondary}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full scale-[1.04] object-contain p-6 opacity-0 mix-blend-multiply transition-[opacity,transform] duration-slower ease-out-expo group-hover/card:scale-100 group-hover/card:opacity-100"
          />
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {out ? <Badge tone="neutral">Sold out</Badge> : product.badge && <Badge tone={product.badge.tone}>{product.badge.label}</Badge>}
        </div>
        <WishlistButton saved={saved} onToggle={toggleSave} pending={savePending} className="absolute right-3 top-3 z-10" />
        {opening && (
          <div className="absolute inset-0 z-20 flex animate-rise items-center justify-center bg-white/50 backdrop-blur-[2px]">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-e2">
              <Spinner className="h-5 w-5 text-brand-700" />
            </span>
          </div>
        )}
        {onQuickAdd && !out && (
          <div className="absolute inset-x-3 bottom-3 z-10 transition-[opacity,transform] duration-slow ease-out-expo [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within/card:translate-y-0 [@media(hover:hover)]:group-focus-within/card:opacity-100 [@media(hover:hover)]:group-hover/card:translate-y-0 [@media(hover:hover)]:group-hover/card:opacity-100">
            <AddToCartButton onAdd={onQuickAdd} size="md" label="Quick add" />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1.5 px-0.5">
        {product.brand && <span className="text-micro uppercase text-ink-500">{product.brand}</span>}
        <h3 className="line-clamp-2 min-h-[2lh] text-body font-medium text-ink-900">
          <Link
            to={product.href ?? '#'}
            prefetch="intent"
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-has-[a:focus-visible]/card:underline"
          >
            {product.name}
          </Link>
        </h3>
        {product.rating !== undefined && <Rating value={product.rating} count={product.reviews} />}
        <Price amount={product.price} compareAt={product.compareAt} currency={product.currency} size="sm" />
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <div className="ds-skeleton aspect-square rounded-card" />
      <div className="ds-skeleton h-3 w-16" />
      <div className="ds-skeleton h-4 w-full" />
      <div className="ds-skeleton h-4 w-2/3" />
      <div className="ds-skeleton h-5 w-24" />
    </div>
  );
}

/* ----------------------------------------------------- Cart count badge */

/** The header bag icon; the count pops whenever it changes. */
export function CartIndicator({ count, onClick, busy }: { count: number; onClick?: () => void; busy?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-busy={busy || undefined}
      aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}
      className="relative flex h-11 w-11 items-center justify-center rounded-full text-ink-800 transition-[background-color,transform] duration-fast hover:bg-ink-100 active:scale-90 focus-visible:outline-none focus-visible:shadow-focus"
    >
      <ShoppingBag className="h-[22px] w-[22px]" />
      {/* A ring traces round the bag while the cart is updating. */}
      {busy && (
        <svg viewBox="0 0 44 44" className="absolute inset-0 h-full w-full animate-spin text-flame-500 [animation-duration:900ms]" aria-hidden="true">
          <circle cx="22" cy="22" r="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="30 100" />
        </svg>
      )}
      {count > 0 && (
        <span
          key={count}
          className="ds-tabular absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] animate-pop items-center justify-center rounded-full bg-flame-600 px-1 text-[11px] font-bold text-white ring-2 ring-white"
        >
          {count}
        </span>
      )}
    </button>
  );
}

/* --------------------------------------------------------- Remove button */

/**
 * The round "remove" control for cart lines, coupons, saved items and
 * addresses. While its request runs the icon becomes a spinner right where
 * the visitor tapped; nothing else on the page changes.
 */
export function RemoveButton({
  label,
  onClick,
  pending,
  icon = 'trash',
  size = 'md',
  className,
}: {
  label: string;
  onClick: () => void;
  pending?: boolean;
  icon?: 'trash' | 'x';
  size?: 'sm' | 'md';
  className?: string;
}) {
  const Icon = icon === 'trash' ? Trash2 : X;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-busy={pending || undefined}
      aria-label={label}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full text-ink-400 transition-[background-color,color,transform] duration-fast',
        'hover:bg-danger-50 hover:text-danger-600 active:scale-90 focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-progress',
        size === 'sm' ? 'h-7 w-7' : 'h-10 w-10',
        className,
      )}
    >
      {pending ? (
        <Spinner className={cn('text-danger-600', size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4')} />
      ) : (
        <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-[18px] w-[18px]'} aria-hidden="true" />
      )}
    </button>
  );
}
