import { ArrowRight, PackageCheck } from 'lucide-react';
import type { LoaderFunctionArgs, MetaFunction } from 'react-router';
import { data, Link, redirect, useLoaderData } from 'react-router';
import { Button, EmptyState, formatMoney } from '~/components/ds';
import { formatDate, OrderStatusBadge, thumb } from '~/components/pagoda/account/order';
import { AccountHeading } from '~/components/pagoda/account/shell';
import { Surface } from '~/components/pagoda/page';
import { OrderTimeline } from '~/components/pagoda/track-order';
import { APP_META_TITLE } from '~/constants';
import { SortOrder } from '~/generated/graphql';
import { getActiveCustomerOrderList } from '~/providers/customer/customer';

export const meta: MetaFunction = () => [{ title: `Track orders - ${APP_META_TITLE}` }, { name: 'robots', content: 'noindex' }];

/** Orders still on their way: placed, but not yet delivered or cancelled. */
const DONE = new Set(['Delivered', 'Cancelled']);

export async function loader({ request }: LoaderFunctionArgs) {
  // Signed in, so we already know whose orders these are: no code or email needed.
  const res = await getActiveCustomerOrderList(
    { take: 30, sort: { createdAt: SortOrder.Desc }, filter: { active: { eq: false } } },
    { request },
  );
  if (!res.activeCustomer) return redirect('/sign-in?redirectTo=/account/track-order');
  const orders = res.activeCustomer.orders.items.filter((o) => !DONE.has(o.state));
  return data({ orders, total: res.activeCustomer.orders.totalItems });
}

export default function TrackOrders() {
  const { orders, total } = useLoaderData<typeof loader>();

  return (
    <div>
      <AccountHeading
        title="Track orders"
        lede={orders.length ? `${orders.length} order${orders.length === 1 ? '' : 's'} on the way.` : 'Everything you ordered has arrived.'}
      />

      {orders.length === 0 ? (
        <Surface>
          <EmptyState
            icon={<PackageCheck />}
            title="Nothing on the way"
            action={
              total > 0 ? (
                <Button asChild variant="outline">
                  <Link to="/account/history">See past orders</Link>
                </Button>
              ) : (
                <Button asChild>
                  <Link to="/">Start shopping</Link>
                </Button>
              )
            }
          >
            {total > 0 ? 'All your orders have been delivered.' : 'When you place an order, you can follow it here.'}
          </EmptyState>
        </Surface>
      ) : (
        <ul className="grid gap-5">
          {orders.map((o, i) => {
            const items = o.lines.reduce((n, l) => n + l.quantity, 0);
            return (
              <li key={o.code} className="animate-rise" style={{ animationDelay: `${i * 50}ms` }}>
                <Surface>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="ds-tabular font-display text-title text-ink-950">#{o.code}</p>
                        <OrderStatusBadge state={o.state} size="sm" />
                      </div>
                      <p className="mt-1 text-small text-ink-500">
                        Placed {formatDate(o.orderPlacedAt)} · {items} item{items === 1 ? '' : 's'} ·{' '}
                        <span className="ds-tabular">{formatMoney(o.totalWithTax, o.currencyCode)}</span>
                      </p>
                    </div>
                    <ul className="flex -space-x-2">
                      {o.lines.slice(0, 4).map((l) => (
                        <li key={l.id} className="h-11 w-11 overflow-hidden rounded-[10px] bg-ink-50 p-1 ring-2 ring-white">
                          <img src={thumb(l.featuredAsset?.preview)} alt="" className="h-full w-full object-contain mix-blend-multiply" loading="lazy" />
                        </li>
                      ))}
                    </ul>
                  </div>

                  <OrderTimeline state={o.state} className="mt-7" />

                  <div className="mt-6 flex justify-end border-t border-ink-100 pt-4">
                    <Button asChild variant="ghost" size="sm" className="h-10">
                      <Link to={`/account/history/${o.code}`} prefetch="intent">
                        Order details
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </Surface>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-6 text-small text-ink-500">
        Ordered as a guest with a different email?{' '}
        <Link to="/track-order" className="font-semibold text-brand-700 hover:underline">
          Track it with the order code
        </Link>
        .
      </p>
    </div>
  );
}
