import { withAreaNames } from '~/utils/area-names.server';
import { CalendarClock, CreditCard, MapPin, Package, Receipt, Truck } from 'lucide-react';
import { Link, useLoaderData } from 'react-router';
import { LoaderFunctionArgs, data, redirect } from 'react-router';
import { formatMoney } from '~/components/ds';
import {
  AddressBlock,
  CardHeading,
  formatDate,
  OrderStatusBadge,
  SummaryRow,
  thumb,
} from '~/components/pagoda/account/order';
import { AccountHeading } from '~/components/pagoda/account/shell';
import { OrderTimeline } from '~/components/pagoda/track-order';
import { Surface } from '~/components/pagoda/page';
import { OrderAddress } from '~/generated/graphql';
import { getOrderByCode } from '~/providers/orders/order';
import { cn } from '~/lib/utils';
import { linePaid, lineSaving, orderTotals } from '~/utils/order-totals';

export async function loader({ request, params }: LoaderFunctionArgs) {
  const { orderId } = params;

  if (!orderId) {
    return redirect('/account/history');
  }

  try {
    const order = await getOrderByCode(orderId, { request });

    if (!order) {
      return redirect('/account/history');
    }

    const [shippingAddress, billingAddress] = await withAreaNames([order.shippingAddress ?? {}, order.billingAddress ?? {}]);
    return data({ order: { ...order, shippingAddress: order.shippingAddress && shippingAddress, billingAddress: order.billingAddress && billingAddress } });
  } catch (error) {
    return redirect('/account/history');
  }
}

const paymentLabel = (method: string) =>
  method
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function OrderDetails() {
  const { order: _order } = useLoaderData<typeof loader>();
  const order = _order as typeof _order & { billingAddress?: OrderAddress | null };
  const money = (n: number) => formatMoney(n, order.currencyCode);
  const totalProducts = order.lines.reduce((sum: number, line) => sum + line.quantity, 0);
  const placed = order.orderPlacedAt ?? order.createdAt;
  const eta = order.customFields?.estimatedDeliveryDate;
  const shipping = order.shippingLines?.[0];
  const payment = order.payments?.find((p) => p.state === 'Settled' || p.state === 'Authorized') ?? order.payments?.[0];
  const email = order.customer?.emailAddress;

  return (
    <div className="space-y-5">
      <AccountHeading
        back={{ to: '/account/history', label: 'All orders' }}
        title={<span className="break-all">Order #{order.code}</span>}
        lede={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <OrderStatusBadge state={order.state} />
            <span>
              {totalProducts} item{totalProducts === 1 ? '' : 's'} · placed {formatDate(placed, true)}
            </span>
          </span>
        }
      />

      <Surface>
        <OrderTimeline state={order.state} />
        {eta && order.state !== 'Cancelled' && order.state !== 'Delivered' && (
          <p className="mt-6 flex items-center gap-2 rounded-control bg-brand-50/70 px-4 py-3 text-body text-ink-700">
            <CalendarClock className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
            Expected by <strong className="font-semibold text-ink-950">{formatDate(eta)}</strong>
          </p>
        )}
      </Surface>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <Surface>
          <CardHeading icon={<Package />}>Items</CardHeading>
          <ul className="-my-1 divide-y divide-ink-100">
            {order.lines.map((line) => (
              <li key={line.id} className="flex gap-4 py-4">
                <Link
                  to={`/products/${line.productVariant.product.slug}`}
                  className="h-16 w-16 shrink-0 rounded-[12px] bg-ink-50 p-1.5 sm:h-20 sm:w-20 sm:p-2"
                >
                  <img src={thumb(line.featuredAsset?.preview)} alt="" loading="lazy" className="h-full w-full object-contain mix-blend-multiply" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <Link
                      to={`/products/${line.productVariant.product.slug}`}
                      className="line-clamp-2 text-body font-medium text-ink-900 hover:text-brand-700"
                    >
                      {line.productVariant.name}
                    </Link>
                    <p className="ds-tabular mt-0.5 text-small text-ink-500">
                      {line.quantity} × {money(line.unitPriceWithTax)}
                    </p>
                  </div>
                  <p className="ds-tabular shrink-0 sm:text-right">
                    <span className={cn('block text-body font-semibold', lineSaving(line) > 0 ? 'text-flame-600' : 'text-ink-950')}>{money(linePaid(line))}</span>
                    {lineSaving(line) > 0 && <s className="block text-small text-ink-500">{money(line.linePriceWithTax)}</s>}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Surface>

        <Surface>
          <CardHeading icon={<Receipt />}>Summary</CardHeading>
          <dl className="space-y-2.5">
            <SummaryRow label="Subtotal" value={money(orderTotals(order).items)} />
            {orderTotals(order).discounts.map((d, i) => (
              <SummaryRow key={i} label={d.label} value={`−${money(d.amount)}`} tone="success" />
            ))}
            {order.surcharges?.map((s) => (
              <SummaryRow key={s.id} label={s.description} value={money(s.priceWithTax)} />
            ))}
            <SummaryRow
              label={shipping?.shippingMethod?.name ? `Delivery · ${shipping.shippingMethod.name}` : 'Delivery'}
              value={orderTotals(order).delivery ? money(orderTotals(order).delivery) : 'Free'}
            />
            <div className="border-t border-ink-100 pt-3">
              <SummaryRow label="Total" value={money(order.totalWithTax)} strong />
            </div>
          </dl>
          {payment && (
            <p className="mt-5 flex items-center gap-2 rounded-control bg-ink-50 px-3 py-2.5 text-small text-ink-600">
              <CreditCard className="h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
              Paid with <span className="font-semibold text-ink-900">{paymentLabel(payment.method)}</span>
            </p>
          )}
        </Surface>
      </div>

      {(order.shippingAddress || order.billingAddress) && (
        <div className="grid gap-5 md:grid-cols-2">
          {order.shippingAddress && (
            <Surface>
              <CardHeading icon={<Truck />}>Delivering to</CardHeading>
              <AddressBlock address={order.shippingAddress} email={email} />
            </Surface>
          )}
          {order.billingAddress && (
            <Surface>
              <CardHeading icon={<MapPin />}>Billing address</CardHeading>
              <AddressBlock address={order.billingAddress} email={email} />
            </Surface>
          )}
        </div>
      )}
    </div>
  );
}
