import { ChevronDown, ShoppingBag, Trash2 } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { Link, useFetcher } from 'react-router';
import { formatMoney, QuantityStepper } from '~/components/ds';
import { PLACEHOLDER_IMAGE } from '~/constants';
import type { OrderDetailFragment } from '~/generated/graphql';
import { cn } from '~/lib/utils';

type Order = Pick<
  OrderDetailFragment,
  'lines' | 'currencyCode' | 'subTotalWithTax' | 'shippingWithTax' | 'totalWithTax' | 'discounts' | 'surcharges' | 'shippingLines' | 'totalQuantity'
>;

export function thumb(preview?: string | null) {
  return preview ? `${preview}?preset=thumb&format=webp` : PLACEHOLDER_IMAGE;
}

/** Order lines with thumbnails. Editable lines go through the shared active-order fetcher. */
export function SummaryLines({
  order,
  editable,
  removeItem,
  adjustOrderLine,
}: {
  order?: Order | null;
  editable?: boolean;
  removeItem?: (lineId: string) => void;
  adjustOrderLine?: (lineId: string, quantity: number) => void;
}) {
  const fetcher = useFetcher({ key: 'active-order' });
  const pendingLine = fetcher.state !== 'idle' ? fetcher.formData?.get('lineId') : null;
  const currency = order?.currencyCode ?? 'NPR';
  const lines = order?.lines ?? [];
  if (!lines.length) {
    return <p className="py-4 text-small text-ink-500">Your cart is empty.</p>;
  }
  return (
    <ul className="divide-y divide-ink-100">
      {lines.map((line) => {
        const pending = pendingLine === line.id;
        const href = `/products/${line.productVariant.product.slug}`;
        return (
          <li key={line.id} className={cn('flex gap-3.5 py-3.5 transition-opacity duration-base first:pt-0', pending && 'pointer-events-none opacity-50')}>
            <Link to={href} className="relative h-16 w-16 shrink-0 rounded-[12px] bg-ink-50 p-1.5 ring-1 ring-ink-100">
              <img src={thumb(line.featuredAsset?.preview)} alt="" className="h-full w-full object-contain mix-blend-multiply" loading="lazy" />
              {!editable && (
                <span className="ds-tabular absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-ink-800 px-1 text-[11px] font-bold text-white">
                  {line.quantity}
                </span>
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-start justify-between gap-2">
                <Link to={href} className="line-clamp-2 text-small font-medium text-ink-900 hover:text-brand-700">
                  {line.productVariant.name}
                </Link>
                <span className="ds-tabular shrink-0 text-small font-semibold text-ink-950">{formatMoney(line.linePriceWithTax, currency)}</span>
              </div>
              {editable ? (
                <div className="flex items-center justify-between gap-2">
                  <QuantityStepper size="sm" value={line.quantity} min={1} onChange={(q) => adjustOrderLine?.(line.id, q)} />
                  <button
                    type="button"
                    onClick={() => removeItem?.(line.id)}
                    aria-label={`Remove ${line.productVariant.name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-danger-50 hover:text-danger-600 focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <span className="ds-tabular text-micro font-medium normal-case tracking-normal text-ink-500">
                  {line.quantity} × {formatMoney(line.unitPriceWithTax, currency)}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Subtotal, discounts, Tech Coins/surcharges, delivery and the grand total. */
export function SummaryTotals({ order, className }: { order?: Order | null; className?: string }) {
  const currency = order?.currencyCode ?? 'NPR';
  const hasShipping = (order?.shippingLines?.length ?? 0) > 0;
  const row = 'flex items-baseline justify-between gap-4 text-body';
  return (
    <dl className={cn('ds-tabular space-y-2.5', className)}>
      <div className={row}>
        <dt className="text-ink-600">Subtotal</dt>
        <dd className="font-medium text-ink-900">{formatMoney(order?.subTotalWithTax ?? 0, currency)}</dd>
      </div>
      {(order?.discounts ?? []).map((d, i) => (
        <div key={`${d.description}-${i}`} className={row}>
          <dt className="min-w-0 truncate text-success-700">{d.description || 'Discount'}</dt>
          <dd className="font-medium text-success-700">−{formatMoney(Math.abs(d.amountWithTax), currency)}</dd>
        </div>
      ))}
      {(order?.surcharges ?? []).map((s) => (
        <div key={s.id} className={row}>
          <dt className={cn('min-w-0 truncate', s.priceWithTax < 0 ? 'text-success-700' : 'text-ink-600')}>{s.description}</dt>
          <dd className={cn('font-medium', s.priceWithTax < 0 ? 'text-success-700' : 'text-ink-900')}>
            {s.priceWithTax < 0 ? '−' : ''}
            {formatMoney(Math.abs(s.priceWithTax), currency)}
          </dd>
        </div>
      ))}
      <div className={row}>
        <dt className="text-ink-600">Delivery</dt>
        <dd className="font-medium text-ink-900">
          {hasShipping ? (order!.shippingWithTax ? formatMoney(order!.shippingWithTax, currency) : 'Free') : <span className="text-small font-normal text-ink-500">Calculated next</span>}
        </dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 border-t border-ink-100 pt-3.5">
        <dt className="text-body-lg font-semibold text-ink-950">Total</dt>
        <dd className="font-display text-title-lg text-ink-950">{formatMoney(order?.totalWithTax ?? 0, currency)}</dd>
      </div>
      <p className="text-right text-small text-ink-500">Taxes included</p>
    </dl>
  );
}

/** Desktop summary card. */
export function OrderSummaryCard({ children, count }: { children: ReactNode; count?: number }) {
  return (
    <section aria-label="Order summary" className="rounded-card bg-white p-6 shadow-e1 ring-1 ring-ink-100">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-title-lg text-ink-950">Order summary</h2>
        {count ? (
          <span className="ds-tabular text-small text-ink-500">
            {count} item{count === 1 ? '' : 's'}
          </span>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** Phone summary: a bar with the total that opens to the full summary. */
export function MobileSummary({ total, count, children }: { total: string; count?: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <section aria-label="Order summary" className="overflow-hidden rounded-card bg-white shadow-e1 ring-1 ring-ink-100">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[56px] w-full items-center gap-3 px-4 py-3 text-left focus-visible:outline-none focus-visible:shadow-focus"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
          <ShoppingBag className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body font-semibold text-ink-900">{open ? 'Hide' : 'Show'} order summary</span>
          {count ? (
            <span className="ds-tabular block text-small text-ink-500">
              {count} item{count === 1 ? '' : 's'}
            </span>
          ) : null}
        </span>
        <span className="ds-tabular font-display text-title text-ink-950">{total}</span>
        <ChevronDown className={cn('h-5 w-5 shrink-0 text-ink-500 transition-transform duration-base ease-out-expo', open && 'rotate-180')} />
      </button>
      <div id={id} className={cn('grid transition-[grid-template-rows] duration-slow ease-out-expo', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="min-h-0 overflow-hidden" inert={!open}>
          <div className="border-t border-ink-100 px-4 pb-5 pt-4">{children}</div>
        </div>
      </div>
    </section>
  );
}
