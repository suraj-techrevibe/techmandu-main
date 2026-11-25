import { ArrowRight, Check, Copy, CreditCard, Mail, MapPin, PackageSearch, Truck } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Alert, Button } from '~/components/ds';
import { OrderTimeline, orderStateLabel } from '~/components/pagoda/track-order';
import type { OrderDetailFragment } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import { hasAddressValue } from '~/utils/address';
import { SummaryLines, SummaryTotals } from './summary';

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

function Detail({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-50 text-ink-600 [&_svg]:h-[18px] [&_svg]:w-[18px]">{icon}</span>
      <div className="min-w-0">
        <p className="text-micro uppercase text-ink-500">{title}</p>
        <div className="mt-0.5 text-body text-ink-900 [overflow-wrap:anywhere]">{children}</div>
      </div>
    </div>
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
  paymentPendingMessage,
}: {
  order: Order;
  deliveryDateRange: string;
  paymentPendingMessage?: string;
}) {
  const address = order.shippingAddress;
  const addressLines = [address?.fullName, address?.city, address?.province, address?.phoneNumber]
    .filter(hasAddressValue)
    .filter((v) => v !== 'default');
  const shippingMethod = order.shippingLines?.[0]?.shippingMethod?.name;
  const payments = (order.payments ?? []).map((p) => methodLabel(p.method));
  const firstName = order.customer?.firstName;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="relative overflow-hidden rounded-sheet bg-white px-6 py-10 text-center shadow-e2 ring-1 ring-ink-100 sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_0%,theme(colors.success.50),transparent_70%)]"
        />
        <div className="relative animate-rise">
          <SuccessMark />
          <p className="mt-7 text-micro uppercase text-flame-600">{orderStateLabel(order.state)}</p>
          <h2 className="mt-1 font-display text-display-xl text-ink-950">
            {firstName ? `Thank you, ${firstName}!` : 'Thank you!'}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-body-lg text-ink-600">
            Your order has been placed successfully. Get delivery by{' '}
            <span className="ds-tabular font-semibold text-ink-900">{deliveryDateRange}</span>.
          </p>
          <div className="mt-6 flex justify-center">
            <CopyCode code={order.code} />
          </div>
          <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" block>
              <Link to={`/track-order?ordercode=${encodeURIComponent(order.code)}`}>
                <PackageSearch className="h-[18px] w-[18px]" />
                Track my order
              </Link>
            </Button>
            <Button asChild size="lg" block variant="outline">
              <Link to="/">
                Continue shopping
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {paymentPendingMessage && <Alert tone="info" title="Payment processing">{paymentPendingMessage}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div className="space-y-6">
          <section className="rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-7">
            <h3 className="mb-6 font-display text-title-lg text-ink-950">Order status</h3>
            <OrderTimeline state={order.state} />
          </section>

          <section className="rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-7">
            <h3 className="mb-5 font-display text-title-lg text-ink-950">Delivery details</h3>
            <div className="grid gap-5 sm:grid-cols-2">
              {addressLines.length > 0 && (
                <Detail icon={<MapPin />} title="Ship to">
                  {addressLines.join(', ')}
                </Detail>
              )}
              {shippingMethod && (
                <Detail icon={<Truck />} title="Delivery">
                  {shippingMethod}
                </Detail>
              )}
              {payments.length > 0 && (
                <Detail icon={<CreditCard />} title="Payment">
                  {payments.join(', ')}
                </Detail>
              )}
              {order.customer?.emailAddress && (
                <Detail icon={<Mail />} title="Contact">
                  {order.customer.emailAddress}
                </Detail>
              )}
            </div>
          </section>
        </div>

        <section aria-label="Order summary" className="rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-display text-title-lg text-ink-950">Your order</h3>
            <span className="ds-tabular text-small text-ink-500">
              {order.totalQuantity} item{order.totalQuantity === 1 ? '' : 's'}
            </span>
          </div>
          <SummaryLines order={order} />
          <SummaryTotals order={order} className="mt-5 border-t border-ink-100 pt-5" />
        </section>
      </div>
    </div>
  );
}
