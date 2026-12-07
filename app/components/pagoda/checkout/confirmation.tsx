import { ArrowRight, Check, Copy, Gift, MapPin, PackageSearch, Truck, UserRound } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Button, PagodaLoader } from '~/components/ds';
import { OrderColumns, OrderDetailsCard, OrderItemsCard, OrderStatusCard } from '~/components/pagoda/order-overview';
import type { OrderDetailFragment } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import { hasAddressValue } from '~/utils/address';
import { giftComboLines, parseStreetLine2 } from '~/utils/lucky-draw';
import { lineSaving, orderTotals } from '~/utils/order-totals';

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

function CopyCode({ code, label = 'Order' }: { code: string; label?: string }) {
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
      aria-label={`Copy ${label.toLowerCase()} ${code}`}
    >
      <span className="text-ink-500">{label}</span>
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
            saving: lineSaving(l),
          }))}
          totals={{
            subtotal: orderTotals(order).items,
            shipping: orderTotals(order).delivery,
            adjustments: [
              ...orderTotals(order).discounts.map((d) => ({ label: d.label, amount: -d.amount })),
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

/* ---------------------------------------------------- Lucky-draw gift */

function GiftDetail({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 py-4 first:pt-0 last:pb-0">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink-50 text-ink-600 [&_svg]:h-[18px] [&_svg]:w-[18px]">{icon}</span>
      <div className="min-w-0 pt-0.5">
        <p className="text-micro uppercase text-ink-500">{title}</p>
        <div className="mt-0.5 text-body text-ink-800 [overflow-wrap:anywhere]">{children}</div>
      </div>
    </li>
  );
}

/**
 * Confirmation for the Dhyantada Sydney lucky-draw gift: the order code is
 * the redemption reference.
 */
export function GiftConfirmation({ order, areaName }: { order: Order; areaName?: string | null }) {
  const combo = giftComboLines(order)[0];
  const recipient = order.shippingAddress;
  const street = parseStreetLine2(recipient?.streetLine2);
  const place = [areaName, street.ward && `Ward ${street.ward}`, street.tole, street.landmark, recipient?.city, recipient?.province]
    .filter(hasAddressValue)
    .join(', ');
  const method = order.shippingLines?.[0]?.shippingMethod?.name;
  const firstName = order.customer?.firstName;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-sheet bg-white p-6 text-center shadow-e2 ring-1 ring-ink-100 sm:p-10">
        <div className="animate-rise">
          <SuccessMark />
          <p className="mt-6 text-micro uppercase tracking-[0.12em] text-flame-700">Dhyantada Sydney • Lucky Draw</p>
          <h1 className="mt-2 font-display text-display-lg text-ink-950">Your gift is on its way{firstName ? `, ${firstName}` : ''}!</h1>
          <p className="mx-auto mt-3 max-w-xl text-body-lg text-ink-600">
            Thank you for redeeming your voucher. Our team will prepare your gift and deliver it to{' '}
            <span className="font-semibold text-ink-900">{recipient?.fullName || 'your recipient'}</span>
            {recipient?.city ? ` in ${recipient.city}` : ''}. We&rsquo;ve emailed the confirmation to {order.customer?.emailAddress ?? 'you'}.
          </p>
          <div className="mt-5 flex flex-col items-center gap-2">
            <p className="text-small text-ink-500">Your redemption reference</p>
            <CopyCode code={order.code} label="Reference" />
          </div>
        </div>
      </section>

      <section aria-label="Gift details" className="rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-7">
        <h2 className="font-display text-title-lg text-ink-950">Gift details</h2>
        <ul className="mt-4 divide-y divide-ink-100">
          <GiftDetail icon={<Gift />} title="Your gift">
            <span className="block font-semibold text-ink-950">{combo?.productVariant.name ?? 'Gift combo'}</span>
            Lucky draw voucher · nothing to pay
          </GiftDetail>
          <GiftDetail icon={<MapPin />} title="Recipient in Nepal">
            <address className="not-italic">
              <span className="block font-semibold text-ink-950">{recipient?.fullName}</span>
              {[recipient?.phoneNumber, place].filter(hasAddressValue).join(' · ')}
            </address>
            {order.customFields?.orderNotes && <span className="mt-1 block text-small italic text-ink-600">&ldquo;{order.customFields.orderNotes}&rdquo;</span>}
          </GiftDetail>
          <GiftDetail icon={<Truck />} title="Delivery">
            {method ? `${method} · ` : ''}Free
          </GiftDetail>
          <GiftDetail icon={<UserRound />} title="From">
            {order.billingAddress?.fullName || [order.customer?.firstName, order.customer?.lastName].filter(Boolean).join(' ')}
            {order.customer?.emailAddress ? ` · ${order.customer.emailAddress}` : ''}
          </GiftDetail>
        </ul>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button asChild size="lg">
          <Link to={`/track-order?ordercode=${encodeURIComponent(order.code)}`}>
            <PackageSearch className="h-[18px] w-[18px]" />
            Track your gift
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/">
            Visit TechMandu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
