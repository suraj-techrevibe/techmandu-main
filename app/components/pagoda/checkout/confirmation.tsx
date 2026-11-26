import { ArrowRight, Check, Copy, PackageSearch } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { Button, PagodaLoader } from '~/components/ds';
import { OrderColumns, OrderDetailsCard, OrderItemsCard, OrderStatusCard } from '~/components/pagoda/order-overview';
import type { OrderDetailFragment } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import { hasAddressValue } from '~/utils/address';

type Order = OrderDetailFragment & { orderPlacedAt?: string | null };

const sparks = Array.from({ length: 10 }, (_, i) => ({
  angle: i * 36,
  tone: i % 2 ? 'bg-flame-400' : 'bg-success-500',
}));

/** Check drawn inside a ring, with a one-off burst of sparks. */
function SuccessMark() {
  return (
    <div className="relative mx-auto h-20 w-20">
      {sparks.map((s) => (
        <span key={s.angle} aria-hidden="true" className="absolute inset-0" style={{ transform: `rotate(${s.angle}deg)` }}>
          <span
            className={cn('absolute left-1/2 top-[-6px] h-2 w-2 animate-burst rounded-full opacity-0', s.tone)}
            style={{ '--angle': '0deg', animationDelay: '260ms' } as CSSProperties}
          />
        </span>
      ))}
      <span className="absolute inset-0 animate-pop rounded-full bg-success-50 ring-8 ring-success-50/60" />
      <span className="absolute inset-2 flex items-center justify-center rounded-full bg-success-600 text-white shadow-e2">
        <svg viewBox="0 0 14 14" className="h-8 w-8" aria-hidden="true">
          <path
            d="M2.5 7.5l3 3 6-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="24"
            className="animate-draw [animation-delay:120ms]"
          />
        </svg>
      </span>
    </div>
  );
}

function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(code).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        });
      }}
      className="inline-flex h-10 items-center gap-2 rounded-full bg-ink-50 px-4 text-small font-semibold text-ink-900 ring-1 ring-ink-200 transition-colors hover:bg-ink-100 focus-visible:outline-none focus-visible:shadow-focus"
      aria-label={`Copy order code ${code}`}
    >
      <span className="text-ink-500">Order</span>
      <span className="ds-tabular tracking-wide">{code}</span>
      {copied ? <Check className="h-4 w-4 text-success-600" /> : <Copy className="h-4 w-4 text-ink-400" />}
    </button>
  );
}

function methodLabel(method: string) {
  const m = method.toLowerCase();
  if (m.includes('stripe')) return 'Card (Stripe)';
  if (m.includes('khalti')) return 'Khalti';
  if (m.includes('qr')) return 'QR payment';
  return method.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function OrderConfirmation({
  order,
  deliveryDateRange,
  confirming,
}: {
  order: Order;
  deliveryDateRange: string;
  /** The order is still active: the payment hasn't been confirmed yet. */
  confirming?: boolean;
}) {
  const address = order.shippingAddress;
  const addressLines = [
    address?.fullName,
    [address?.streetLine2, address?.city].filter(hasAddressValue).join(', '),
    address?.province,
    address?.phoneNumber,
  ]
    .filter(hasAddressValue)
    .filter((v) => v !== 'default');
  const shippingMethod = order.shippingLines?.[0]?.shippingMethod?.name;
  const payments = (order.payments ?? []).filter((p) => p.state !== 'Declined' && p.state !== 'Cancelled').map((p) => methodLabel(p.method));
  const firstName = order.customer?.firstName;
  const currency = order.currencyCode;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Hero: compact and horizontal, so the order itself stays above the fold. */}
      <section className="relative overflow-hidden rounded-sheet bg-white p-6 shadow-e2 ring-1 ring-ink-100 sm:p-8">
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0',
            confirming
              ? 'bg-[radial-gradient(50%_120%_at_0%_0%,theme(colors.brand.50),transparent_70%)]'
              : 'bg-[radial-gradient(50%_120%_at_0%_0%,theme(colors.success.50),transparent_70%)]',
          )}
        />
        <div className="relative flex animate-rise flex-col gap-6 md:flex-row md:items-center">
          {confirming ? (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-brand-50 ring-8 ring-brand-50/60">
              <PagodaLoader />
            </div>
          ) : (
            <div className="shrink-0">
              <SuccessMark />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-display-lg text-ink-950">
              {confirming ? 'Confirming your payment…' : firstName ? `Thank you, ${firstName}!` : 'Thank you for your order!'}
            </h1>
            <p className="mt-2 max-w-xl text-body-lg text-ink-600">
              {confirming ? (
                'This usually takes a few seconds. Please keep this page open.'
              ) : (
                <>
                  Your order is confirmed. Expected delivery{' '}
                  <span className="ds-tabular font-semibold text-ink-900">{deliveryDateRange}</span>.
                </>
              )}
            </p>
            <div className="mt-4">
              <CopyCode code={order.code} />
            </div>
          </div>
          {!confirming && (
            <div className="grid shrink-0 gap-3 sm:grid-cols-2 md:w-64 md:grid-cols-1">
              <Button asChild size="lg" block>
                <Link to={`/track-order?ordercode=${encodeURIComponent(order.code)}`}>
                  <PackageSearch className="h-[18px] w-[18px]" />
                  Track order
                </Link>
              </Button>
              <Button asChild size="lg" block variant="outline">
                <Link to="/">
                  Keep shopping
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      <OrderStatusCard code={order.code} state={confirming ? 'ArrangingPayment' : order.state} placedAt={order.orderPlacedAt} eta={confirming ? null : deliveryDateRange} />

      <OrderColumns>
        <OrderItemsCard
          currency={currency}
          lines={order.lines.map((l) => ({
            id: l.id,
            name: l.productVariant.name,
            slug: l.productVariant.product.slug,
            image: l.featuredAsset?.preview,
            quantity: l.quantity,
            unitPrice: l.unitPriceWithTax,
            linePrice: l.linePriceWithTax,
          }))}
          totals={{
            subtotal: order.subTotalWithTax,
            shipping: order.shippingWithTax,
            adjustments: [
              ...order.discounts.map((d) => ({ label: d.description, amount: -Math.abs(d.amountWithTax) })),
              ...(order.surcharges ?? []).map((x) => ({ label: x.description, amount: x.priceWithTax })),
            ],
            total: order.totalWithTax,
          }}
        />
        <OrderDetailsCard
          address={addressLines}
          shippingMethod={shippingMethod}
          payment={payments.join(', ') || null}
          email={order.customer?.emailAddress}
          footer={
            <p className="text-small text-ink-500">
              We&rsquo;ll email updates to you as your order moves. Questions?{' '}
              <Link to="/contact" className="font-semibold text-brand-700 hover:underline">
                Contact us
              </Link>
              .
            </p>
          }
        />
      </OrderColumns>
    </div>
  );
}
