import { CalendarClock, MapPin, PackageSearch } from 'lucide-react';
import type { LoaderFunctionArgs, MetaFunction } from 'react-router';
import { Link, redirect, useLoaderData } from 'react-router';
import { Alert, Badge, formatMoney } from '~/components/ds';
import { PageHeader, Surface } from '~/components/pagoda/page';
import { orderStateLabel, OrderTimeline, TrackOrderForm } from '~/components/pagoda/track-order';
import { APP_META_TITLE, PLACEHOLDER_IMAGE } from '~/constants';
import { getActiveCustomer } from '~/providers/customer/customer';
import { getOrderByCode, getTrackMyOrder } from '~/providers/orders/order';

export const meta: MetaFunction = () => [{ title: `Track your order - ${APP_META_TITLE}` }, { name: 'robots', content: 'noindex' }];

export async function loader({ request }: LoaderFunctionArgs) {
  const params = new URL(request.url).searchParams;
  const code = (params.get('ordercode') || '').trim().toUpperCase();
  const email = (params.get('email') || '').trim();
  const signedIn = !!(await getActiveCustomer({ request })).activeCustomer;
  // Signed-in customers already have all their orders tracked in the account.
  if (!code && signedIn) throw redirect('/account/track-order');
  if (!code) return { code, email, signedIn, order: null, error: null };

  // Guests prove ownership with the order's email. Signed-in customers can
  // look up their own orders by code alone.
  if (email) {
    try {
      const { trackOrder } = await getTrackMyOrder(code, email, { request });
      return { code, email, signedIn, order: trackOrder ?? null, error: trackOrder ? null : ('not-found' as const) };
    } catch (e) {
      return { code, email, signedIn, order: null, error: String(e).includes('not found') ? ('not-found' as const) : ('failed' as const) };
    }
  }
  try {
    const order = await getOrderByCode(code, { request });
    if (order) return { code, email, signedIn, order, error: null };
  } catch {
    // Not this visitor's order: fall through and ask for the email.
  }
  return { code, email, signedIn, order: null, error: signedIn ? ('not-found' as const) : ('need-email' as const) };
}

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit' });

export default function TrackOrderPage() {
  const { code, email, signedIn, order, error } = useLoaderData<typeof loader>();

  return (
    <div className="font-text text-ink-900 antialiased">
      <PageHeader
        crumbs={[{ label: 'Track order' }]}
        title="Track your order"
        lede={signedIn ? 'Enter the order code to see where it is.' : 'Enter your order code and the email you ordered with to see where your order is.'}
      >
        <div className="mt-6 max-w-2xl">
          <TrackOrderForm defaultCode={code} defaultEmail={email} askEmail={!signedIn} />
        </div>
      </PageHeader>

      <div className="container py-8 sm:py-12">
        {code && !order && error && (
          <div className="mx-auto max-w-2xl">
            {error === 'need-email' ? (
              <Alert tone="info" title="Add the email you ordered with">
                For your privacy, we need the order&rsquo;s email address to show its details.
              </Alert>
            ) : (
              <Alert tone={error === 'failed' ? 'danger' : 'warning'} title={error === 'failed' ? 'We couldn’t look that up right now' : 'No order matches those details'}>
                {error === 'failed' ? 'Please try again in a moment.' : 'Check the order code and email in your confirmation email.'} Still stuck?{' '}
                <Link to="/contact" className="font-semibold text-brand-700 hover:underline">
                  Contact us
                </Link>
                .
              </Alert>
            )}
          </div>
        )}

        {!code && (
          <div className="mx-auto flex max-w-2xl flex-col items-center py-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-50 text-ink-500">
              <PackageSearch className="h-8 w-8" />
            </span>
            <p className="mt-4 max-w-sm text-body text-ink-500">
              Signed in? Your orders are all in{' '}
              <Link to="/account/history" className="font-semibold text-brand-700 hover:underline">
                your account
              </Link>
              .
            </p>
          </div>
        )}

        {order && <OrderResult order={order} />}
      </div>
    </div>
  );
}

type Order = NonNullable<Awaited<ReturnType<typeof loader>>['order']>;

function OrderResult({ order }: { order: Order }) {
  const placed = order.orderPlacedAt ? new Date(order.orderPlacedAt) : null;
  const eta = order.customFields?.estimatedDeliveryDate ? new Date(order.customFields.estimatedDeliveryDate) : null;
  const address = order.shippingAddress;
  const currency = order.currencyCode;

  return (
    <div className="mx-auto grid max-w-5xl animate-rise items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <Surface>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-micro uppercase text-ink-500">Order</p>
              <p className="ds-tabular mt-1 font-display text-title-lg text-ink-950">#{order.code}</p>
              {placed && (
                <p className="mt-1 text-small text-ink-500">
                  Placed {dateFmt.format(placed)} at {timeFmt.format(placed)}
                </p>
              )}
            </div>
            <Badge tone={order.state === 'Cancelled' ? 'danger' : order.state === 'Delivered' ? 'success' : 'brand'}>{orderStateLabel(order.state)}</Badge>
          </div>
          <OrderTimeline state={order.state} className="mt-8" />
          {eta && order.state !== 'Delivered' && order.state !== 'Cancelled' && (
            <p className="mt-8 flex items-center gap-2 rounded-control bg-brand-50/60 px-4 py-3 text-body text-brand-900">
              <CalendarClock className="h-5 w-5 shrink-0 text-brand-700" />
              Estimated delivery <strong className="font-semibold">{dateFmt.format(eta)}</strong>
            </p>
          )}
        </Surface>

        <Surface className="p-0 sm:p-0">
          <h2 className="px-5 pt-5 font-display text-title text-ink-950 sm:px-7 sm:pt-6">
            {order.totalQuantity} item{order.totalQuantity === 1 ? '' : 's'}
          </h2>
          <ul className="mt-2 divide-y divide-ink-100">
            {order.lines.map((line) => (
              <li key={line.id} className="flex items-center gap-4 px-5 py-4 sm:px-7">
                <span className="h-16 w-16 shrink-0 rounded-[12px] bg-ink-50 p-1.5">
                  <img
                    src={line.featuredAsset?.preview ? `${line.featuredAsset.preview}?preset=thumb&format=webp` : PLACEHOLDER_IMAGE}
                    alt=""
                    className="h-full w-full object-contain mix-blend-multiply"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <Link to={`/products/${line.productVariant.product.slug}`} className="line-clamp-2 text-body font-medium text-ink-900 hover:text-brand-700">
                    {line.productVariant.name}
                  </Link>
                  <p className="ds-tabular mt-0.5 text-small text-ink-500">
                    {line.quantity} × {formatMoney(line.unitPriceWithTax, currency)}
                  </p>
                </div>
                <p className="ds-tabular text-body font-semibold text-ink-900">{formatMoney(line.linePriceWithTax, currency)}</p>
              </li>
            ))}
          </ul>
        </Surface>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-28">
        <Surface className="sm:p-6">
          <h2 className="font-display text-title text-ink-950">Summary</h2>
          <dl className="ds-tabular mt-4 space-y-2.5 text-body">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-600">Subtotal</dt>
              <dd>{formatMoney(order.subTotalWithTax, currency)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-600">Delivery</dt>
              <dd>{formatMoney(order.shippingWithTax, currency)}</dd>
            </div>
            {order.discounts.map((d) => (
              <div key={d.description} className="flex justify-between gap-4 text-success-700">
                <dt>{d.description}</dt>
                <dd>−{formatMoney(Math.abs(d.amountWithTax), currency)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 border-t border-ink-100 pt-3">
              <dt className="font-semibold text-ink-950">Total</dt>
              <dd className="font-display text-title-lg text-ink-950">{formatMoney(order.totalWithTax, currency)}</dd>
            </div>
          </dl>
        </Surface>
        {address?.streetLine1 && (
          <Surface className="sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-title text-ink-950">
              <MapPin className="h-5 w-5 text-flame-600" />
              Delivering to
            </h2>
            <address className="mt-3 text-body not-italic leading-relaxed text-ink-700">
              {address.fullName && <span className="block font-semibold text-ink-900">{address.fullName}</span>}
              {[address.streetLine1, address.streetLine2].filter(Boolean).join(', ')}
              <br />
              {[address.city, address.province].filter(Boolean).join(', ')}
            </address>
          </Surface>
        )}
      </aside>
    </div>
  );
}
