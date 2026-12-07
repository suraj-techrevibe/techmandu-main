import { PackageSearch } from 'lucide-react';
import type { LoaderFunctionArgs, MetaFunction } from 'react-router';
import { Link, redirect, useLoaderData } from 'react-router';
import { Alert } from '~/components/ds';
import { OrderColumns, OrderDetailsCard, OrderItemsCard, OrderStatusCard } from '~/components/pagoda/order-overview';
import { PageHeader, Surface } from '~/components/pagoda/page';
import { TrackOrderForm } from '~/components/pagoda/track-order';
import { APP_META_TITLE } from '~/constants';
import { getActiveCustomer } from '~/providers/customer/customer';
import { getOrderByCode, getTrackMyOrder } from '~/providers/orders/order';
import { lineSaving, orderTotals } from '~/utils/order-totals';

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
  const address = order.shippingAddress;
  // streetLine1 holds the delivery-area id; show the readable parts only.
  const addressLines = [address?.fullName, [address?.streetLine2, address?.city].filter(Boolean).join(', '), address?.province].filter(
    (v): v is string => !!v && v !== 'default',
  );
  const full = order as Order & {
    shippingLines?: { shippingMethod?: { name?: string } | null }[];
    surcharges?: { description: string; priceWithTax: number }[];
    payments?: { method: string; state: string }[];
  };
  return (
    <div className="mx-auto max-w-5xl animate-rise space-y-6">
      <OrderStatusCard code={order.code} state={order.state} placedAt={order.orderPlacedAt} eta={order.customFields?.estimatedDeliveryDate} />
      <OrderColumns>
        <OrderItemsCard
          currency={order.currencyCode}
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
              ...(full.surcharges ?? []).map((x) => ({ label: x.description, amount: x.priceWithTax })),
            ],
            total: order.totalWithTax,
          }}
        />
        <OrderDetailsCard
          address={addressLines}
          shippingMethod={full.shippingLines?.[0]?.shippingMethod?.name}
          footer={
            <p className="text-small text-ink-500">
              Something not right?{' '}
              <Link to="/contact" className="font-semibold text-brand-700 hover:underline">
                Contact us
              </Link>{' '}
              with your order code.
            </p>
          }
        />
      </OrderColumns>
    </div>
  );
}
