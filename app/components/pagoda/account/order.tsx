import { ChevronRight, Receipt } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Badge, formatMoney } from '~/components/ds';
import { orderStateLabel } from '~/components/pagoda/track-order';
import { PLACEHOLDER_IMAGE } from '~/constants';
import { cn } from '~/lib/utils';
import { hasAddressValue } from '~/utils/address';

/* ---------------------------------------------------------------- Helpers */

const TZ = 'Asia/Kathmandu';

/** Fixed locale and zone so server and client render the same string. */
export function formatDate(value?: string | Date | null, withTime = false) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: TZ,
    ...(withTime ? { hour: 'numeric', minute: '2-digit', hour12: true } : {}),
  });
}

type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

export function orderStateTone(state: string): Tone {
  switch (state) {
    case 'Delivered':
      return 'success';
    case 'Cancelled':
      return 'danger';
    case 'ArrangingPayment':
    case 'ArrangingAdditionalPayment':
    case 'Modifying':
      return 'warning';
    case 'PaymentAuthorized':
    case 'PaymentSettled':
    case 'PartiallyShipped':
    case 'Shipped':
    case 'PartiallyDelivered':
      return 'brand';
    default:
      return 'neutral';
  }
}

export function OrderStatusBadge({ state, size }: { state: string; size?: 'sm' | 'md' }) {
  const tone = orderStateTone(state);
  return (
    <Badge tone={tone} size={size}>
      <span
        aria-hidden="true"
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          tone === 'success' && 'bg-success-500',
          tone === 'danger' && 'bg-danger-500',
          tone === 'warning' && 'bg-warning-500',
          tone === 'brand' && 'bg-brand-500',
          tone === 'neutral' && 'bg-ink-400',
        )}
      />
      {orderStateLabel(state)}
    </Badge>
  );
}

export const thumb = (url?: string | null) => (url ? `${url}?preset=thumb&format=webp` : PLACEHOLDER_IMAGE);

/* ------------------------------------------------------------- Order card */

export type OrderCardData = {
  code: string;
  state: string;
  orderPlacedAt?: string | null;
  currencyCode: string;
  totalWithTax: number;
  lines: { id: string; quantity: number; featuredAsset?: { preview: string } | null; productVariant: { name: string } }[];
};

/** One order in the history list; the whole card links to its detail page. */
export function OrderCard({ order, className, style }: { order: OrderCardData; className?: string; style?: React.CSSProperties }) {
  const items = order.lines.reduce((n, l) => n + l.quantity, 0);
  const shown = order.lines.slice(0, 4);
  const extra = order.lines.length - shown.length;
  const first = order.lines[0]?.productVariant.name;
  return (
    <article
      style={style}
      className={cn(
        'group/order relative animate-rise rounded-card bg-white p-4 shadow-e1 ring-1 ring-ink-100 transition-[box-shadow,transform] duration-base ease-out-expo hover:shadow-e2 sm:p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h3 className="font-display text-title text-ink-950">
            <Link
              to={`/account/history/${order.code}`}
              prefetch="intent"
              className="after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:outline-none focus-visible:after:shadow-focus"
            >
              <span className="sr-only">Order </span>#{order.code}
            </Link>
          </h3>
          <p className="mt-0.5 text-small text-ink-500">Placed {formatDate(order.orderPlacedAt)}</p>
        </div>
        <OrderStatusBadge state={order.state} />
      </div>

      <div className="mt-4 flex items-center gap-4">
        <ul className="flex shrink-0 -space-x-3" aria-hidden="true">
          {shown.map((l) => (
            <li key={l.id} className="h-14 w-14 rounded-[12px] bg-ink-50 p-1.5 ring-2 ring-white">
              <img src={thumb(l.featuredAsset?.preview)} alt="" loading="lazy" className="h-full w-full object-contain mix-blend-multiply" />
            </li>
          ))}
          {extra > 0 && (
            <li className="ds-tabular flex h-14 w-14 items-center justify-center rounded-[12px] bg-ink-100 text-small font-semibold text-ink-600 ring-2 ring-white">
              +{extra}
            </li>
          )}
        </ul>
        <div className="min-w-0 flex-1">
          {first && <p className="line-clamp-1 text-body text-ink-800">{first}</p>}
          <p className="text-small text-ink-500">
            {items} item{items === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink-100 pt-3">
        <span className="ds-tabular text-body font-semibold text-ink-950">{formatMoney(order.totalWithTax, order.currencyCode)}</span>
        <span className="flex items-center gap-1 text-small font-semibold text-brand-700">
          View details
          <ChevronRight className="h-4 w-4 transition-transform duration-base ease-out-expo group-hover/order:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

/** Compact one-line order for the overview. */
export function OrderRow({ order }: { order: OrderCardData }) {
  const items = order.lines.reduce((n, l) => n + l.quantity, 0);
  const first = order.lines[0];
  return (
    <Link
      to={`/account/history/${order.code}`}
      prefetch="intent"
      className="group/row -mx-2 flex items-center gap-4 rounded-control px-2 py-3 transition-colors hover:bg-ink-25 focus-visible:outline-none focus-visible:shadow-focus"
    >
      <span className="h-14 w-14 shrink-0 rounded-[12px] bg-ink-50 p-1.5">
        <img src={thumb(first?.featuredAsset?.preview)} alt="" loading="lazy" className="h-full w-full object-contain mix-blend-multiply" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-display text-body font-semibold text-ink-950">#{order.code}</span>
          <OrderStatusBadge state={order.state} size="sm" />
        </span>
        <span className="mt-0.5 block truncate text-small text-ink-500">
          {formatDate(order.orderPlacedAt)} · {items} item{items === 1 ? '' : 's'}
          <span className="hidden sm:inline">{first ? ` · ${first.productVariant.name}` : ''}</span>
        </span>
      </span>
      <span className="ds-tabular shrink-0 text-right text-body font-semibold text-ink-950">{formatMoney(order.totalWithTax, order.currencyCode)}</span>
      <ChevronRight className="hidden h-4 w-4 shrink-0 text-ink-400 transition-transform duration-base group-hover/row:translate-x-0.5 sm:block" aria-hidden="true" />
    </Link>
  );
}

/* ------------------------------------------------------------ Address box */

export type AddressLike = {
  fullName?: string | null;
  company?: string | null;
  streetLine1?: string | null;
  streetLine2?: string | null;
  city?: string | null;
  province?: string | null;
  postalCode?: string | null;
  countryCode?: string | null;
  country?: { name?: string | null } | string | null;
  phoneNumber?: string | null;
};

export function addressLines(a: AddressLike) {
  return [
    [a.streetLine1, a.streetLine2].filter(hasAddressValue).join(', '),
    [a.city, a.province, a.postalCode].filter(hasAddressValue).join(', '),
    typeof a.country === 'string' ? a.country : (a.country?.name ?? undefined),
  ].filter(hasAddressValue);
}

export function AddressBlock({ address, email, className }: { address: AddressLike; email?: string | null; className?: string }) {
  return (
    <address className={cn('text-body not-italic leading-relaxed text-ink-700', className)}>
      {hasAddressValue(address.fullName) && <p className="font-semibold text-ink-950">{address.fullName}</p>}
      {hasAddressValue(address.company) && <p>{address.company}</p>}
      {addressLines(address).map((l) => (
        <p key={l}>{l}</p>
      ))}
      {hasAddressValue(address.phoneNumber) && <p className="mt-1.5 ds-tabular">{address.phoneNumber}</p>}
      {email && <p className="break-all">{email}</p>}
    </address>
  );
}

/* --------------------------------------------------------- Summary rows */

export function SummaryRow({ label, value, strong, tone }: { label: ReactNode; value: ReactNode; strong?: boolean; tone?: 'success' }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', strong ? 'text-body-lg' : 'text-body')}>
      <dt className={strong ? 'font-semibold text-ink-950' : 'text-ink-600'}>{label}</dt>
      <dd className={cn('ds-tabular text-right', strong ? 'font-display text-title-lg text-ink-950' : 'font-medium text-ink-900', tone === 'success' && 'text-success-700')}>
        {value}
      </dd>
    </div>
  );
}

/** Small icon + heading used inside detail cards. */
export function CardHeading({ icon = <Receipt />, children, aside }: { icon?: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2.5 font-display text-title text-ink-950">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-700 [&_svg]:h-4 [&_svg]:w-4">{icon}</span>
        {children}
      </h2>
      {aside}
    </div>
  );
}

