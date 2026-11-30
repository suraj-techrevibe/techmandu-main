import { CalendarClock, CreditCard, Mail, MapPin, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Badge, formatMoney } from '~/components/ds';
import { orderStateLabel, OrderTimeline } from '~/components/pagoda/track-order';
import { PLACEHOLDER_IMAGE } from '~/constants';
import { cn } from '~/lib/utils';

/**
 * The shared order layout for the confirmation and track-order pages:
 * a full-width status card, then two equal columns (items + totals, and
 * delivery details) that stretch to the same height.
 */

const card = 'rounded-card bg-white shadow-e1 ring-1 ring-ink-100';
const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kathmandu' });

export type OverviewLine = {
  id: string;
  name: string;
  slug?: string;
  image?: string | null;
  quantity: number;
  unitPrice: number;
  linePrice: number;
  /** Taken off by a promotion. */
  saving?: number;
};

export type OverviewTotals = {
  subtotal: number;
  shipping: number;
  adjustments?: { label: string; amount: number }[];
  total: number;
};

export function stateTone(state: string) {
  return state === 'Cancelled' ? 'danger' : state === 'Delivered' ? 'success' : state === 'AddingItems' || state === 'ArrangingPayment' ? 'warning' : 'brand';
}

export function OrderStatusCard({
  code,
  state,
  placedAt,
  eta,
  aside,
}: {
  code: string;
  state: string;
  placedAt?: string | Date | null;
  /** A date, or a ready-made range like "28 Nov – 1 Dec". */
  eta?: string | Date | null;
  aside?: ReactNode;
}) {
  const etaText = eta ? (typeof eta === 'string' && !/^\d{4}-/.test(eta) ? eta : dateFmt.format(new Date(eta))) : null;
  const showEta = etaText && state !== 'Delivered' && state !== 'Cancelled';
  return (
    <section className={cn(card, 'p-5 sm:p-7')}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="ds-tabular font-display text-title-lg text-ink-950">#{code}</p>
            <Badge tone={stateTone(state)}>{orderStateLabel(state)}</Badge>
          </div>
          {placedAt && <p className="mt-1 text-small text-ink-500">Placed {dateFmt.format(new Date(placedAt))}</p>}
        </div>
        {aside}
      </div>
      <OrderTimeline state={state} className="mt-8" />
      {showEta && (
        <p className="mt-7 flex items-center gap-2.5 rounded-control bg-brand-50/60 px-4 py-3 text-body text-brand-900">
          <CalendarClock className="h-5 w-5 shrink-0 text-brand-700" />
          Estimated delivery <strong className="ds-tabular font-semibold">{etaText}</strong>
        </p>
      )}
    </section>
  );
}

export function OrderColumns({ children }: { children: ReactNode }) {
  return <div className="grid items-stretch gap-6 lg:grid-cols-2">{children}</div>;
}

export function OrderItemsCard({ lines, currency, totals }: { lines: OverviewLine[]; currency: string; totals: OverviewTotals }) {
  const count = lines.reduce((n, l) => n + l.quantity, 0);
  const money = (n: number) => formatMoney(n, currency);
  return (
    <section aria-label="Items" className={cn(card, 'flex flex-col p-5 sm:p-7')}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-title-lg text-ink-950">Items</h2>
        <span className="ds-tabular text-small text-ink-500">
          {count} item{count === 1 ? '' : 's'}
        </span>
      </div>
      <ul className="mt-4 divide-y divide-ink-100">
        {lines.map((l) => (
          <li key={l.id} className="flex items-center gap-4 py-3.5 first:pt-0">
            <span className="h-16 w-16 shrink-0 rounded-[12px] bg-ink-50 p-1.5 ring-1 ring-ink-100">
              <img src={l.image ? `${l.image}?preset=thumb&format=webp` : PLACEHOLDER_IMAGE} alt="" loading="lazy" className="h-full w-full object-contain mix-blend-multiply" />
            </span>
            <div className="min-w-0 flex-1">
              {l.slug ? (
                <Link to={`/products/${l.slug}`} className="line-clamp-2 text-body font-medium text-ink-900 hover:text-brand-700">
                  {l.name}
                </Link>
              ) : (
                <p className="line-clamp-2 text-body font-medium text-ink-900">{l.name}</p>
              )}
              <p className="ds-tabular mt-0.5 text-small text-ink-500">
                {l.quantity} × {money(l.unitPrice)}
              </p>
            </div>
            <p className="ds-tabular shrink-0 text-right">
              <span className={cn('block text-body font-semibold', l.saving ? 'text-flame-600' : 'text-ink-950')}>{money(l.linePrice - (l.saving ?? 0))}</span>
              {l.saving ? <s className="block text-small text-ink-500">{money(l.linePrice)}</s> : null}
            </p>
          </li>
        ))}
      </ul>
      {/* Totals sit at the bottom so both columns end on the same line. */}
      <dl className="ds-tabular mt-auto space-y-2.5 border-t border-ink-100 pt-5 text-body">
        <div className="flex justify-between gap-4">
          <dt className="text-ink-600">Subtotal</dt>
          <dd className="text-ink-900">{money(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink-600">Delivery</dt>
          <dd className="text-ink-900">{totals.shipping ? money(totals.shipping) : 'Free'}</dd>
        </div>
        {(totals.adjustments ?? []).map((a) => (
          <div key={a.label} className={cn('flex justify-between gap-4', a.amount < 0 && 'text-success-700')}>
            <dt>{a.label}</dt>
            <dd>{a.amount < 0 ? `−${money(Math.abs(a.amount))}` : money(a.amount)}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 border-t border-ink-100 pt-3">
          <dt className="font-semibold text-ink-950">Total</dt>
          <dd className="font-display text-title-lg text-ink-950">{money(totals.total)}</dd>
        </div>
      </dl>
    </section>
  );
}

export function OrderDetailsCard({
  address,
  shippingMethod,
  payment,
  email,
  footer,
}: {
  address?: string[];
  shippingMethod?: string | null;
  payment?: string | null;
  email?: string | null;
  footer?: ReactNode;
}) {
  const rows: { icon: ReactNode; title: string; value: ReactNode }[] = [];
  if (address?.length)
    rows.push({
      icon: <MapPin />,
      title: 'Delivering to',
      value: (
        <address className="not-italic">
          <span className="block font-semibold text-ink-950">{address[0]}</span>
          {address.slice(1).join(', ')}
        </address>
      ),
    });
  if (shippingMethod) rows.push({ icon: <Truck />, title: 'Delivery', value: shippingMethod });
  if (payment) rows.push({ icon: <CreditCard />, title: 'Payment', value: payment });
  if (email) rows.push({ icon: <Mail />, title: 'Contact', value: email });

  return (
    <section aria-label="Delivery details" className={cn(card, 'flex flex-col p-5 sm:p-7')}>
      <h2 className="font-display text-title-lg text-ink-950">Delivery details</h2>
      <ul className="mt-4 divide-y divide-ink-100">
        {rows.map((r) => (
          <li key={r.title} className="flex gap-4 py-4 first:pt-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink-50 text-ink-600 [&_svg]:h-[18px] [&_svg]:w-[18px]">{r.icon}</span>
            <div className="min-w-0 pt-0.5">
              <p className="text-micro uppercase text-ink-500">{r.title}</p>
              <div className="mt-0.5 text-body text-ink-800 [overflow-wrap:anywhere]">{r.value}</div>
            </div>
          </li>
        ))}
      </ul>
      {footer && <div className="mt-auto border-t border-ink-100 pt-5">{footer}</div>}
    </section>
  );
}
