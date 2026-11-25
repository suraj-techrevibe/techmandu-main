import { ChevronLeft, ChevronRight, ReceiptText } from 'lucide-react';
import { Link, useLoaderData, useNavigation } from 'react-router';
import { LoaderFunctionArgs, data, redirect } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button, EmptyState } from '~/components/ds';
import { OrderCard } from '~/components/pagoda/account/order';
import { AccountHeading } from '~/components/pagoda/account/shell';
import { OrderListOptions, SortOrder } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import { getActiveCustomerOrderList } from '~/providers/customer/customer';
import {
  paginationValidationSchema,
  translatePaginationFrom,
  translatePaginationTo,
} from '~/utils/pagination';

const paginationLimitMinimumDefault = 10;
const allowedPaginationLimits = new Set<number>([
  paginationLimitMinimumDefault,
  20,
  30,
]);
const orderPaginationSchema = paginationValidationSchema(
  allowedPaginationLimits,
);

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const limit = url.searchParams.get('limit') ?? paginationLimitMinimumDefault;
  const page = url.searchParams.get('page') ?? 1;

  const zodResult = orderPaginationSchema.safeParse({ limit, page });
  if (!zodResult.success) {
    url.search = '';
    return redirect(url.href);
  }

  const orderListOptions: OrderListOptions = {
    take: zodResult.data.limit,
    skip: (zodResult.data.page - 1) * zodResult.data.limit,
    sort: { createdAt: SortOrder.Desc },
    filter: { active: { eq: false } },
  };

  const res = await getActiveCustomerOrderList(orderListOptions, { request });
  if (!res.activeCustomer) {
    return redirect('/sign-in');
  }
  return data({
    orderList: res.activeCustomer.orders,
    appliedPaginationLimit: zodResult.data.limit,
    appliedPaginationPage: zodResult.data.page,
  });
}

function pageHref(page: number, limit: number) {
  const p = new URLSearchParams();
  if (page > 1) p.set('page', String(page));
  if (limit !== paginationLimitMinimumDefault) p.set('limit', String(limit));
  const s = p.toString();
  return `/account/history${s ? `?${s}` : ''}`;
}

function Pagination({ page, limit, total }: { page: number; limit: number; total: number }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (pages <= 1) return null;
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const nums = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);
  const arrow = 'flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-ink-200 bg-white text-ink-800 transition-colors hover:bg-ink-50';
  const off = 'pointer-events-none opacity-40';
  return (
    <nav aria-label="Order pages" className="flex items-center justify-center gap-2">
      <Link
        to={pageHref(page - 1, limit)}
        preventScrollReset
        aria-label="Previous page"
        aria-disabled={page <= 1 || undefined}
        tabIndex={page <= 1 ? -1 : undefined}
        className={cn(arrow, page <= 1 && off)}
      >
        <ChevronLeft className="h-5 w-5" />
      </Link>
      <span className="text-small text-ink-600 sm:hidden">
        Page <span className="ds-tabular font-semibold text-ink-950">{page}</span> of <span className="ds-tabular">{pages}</span>
      </span>
      <ul className="hidden items-center gap-1 sm:flex">
        {nums.map((n) => (
          <li key={n}>
            <Link
              to={pageHref(n, limit)}
              preventScrollReset
              aria-current={n === page ? 'page' : undefined}
              className={cn(
                'ds-tabular flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-body font-semibold transition-colors',
                n === page ? 'bg-brand-700 text-white shadow-e1' : 'text-ink-700 hover:bg-ink-100',
              )}
            >
              {n}
            </Link>
          </li>
        ))}
      </ul>
      <Link
        to={pageHref(page + 1, limit)}
        preventScrollReset
        aria-label="Next page"
        aria-disabled={page >= pages || undefined}
        tabIndex={page >= pages ? -1 : undefined}
        className={cn(arrow, page >= pages && off)}
      >
        <ChevronRight className="h-5 w-5" />
      </Link>
    </nav>
  );
}

export default function AccountHistory() {
  const { orderList, appliedPaginationLimit, appliedPaginationPage } =
    useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const loading = navigation.state === 'loading' && navigation.location?.pathname === '/account/history';

  const from = translatePaginationFrom(appliedPaginationPage, appliedPaginationLimit);
  const to = translatePaginationTo(appliedPaginationPage, appliedPaginationLimit, orderList.items.length);

  return (
    <div>
      <AccountHeading
        title="Orders"
        lede={
          orderList.totalItems > 0
            ? `${orderList.totalItems} order${orderList.totalItems === 1 ? '' : 's'} so far. Tap one to see where it is.`
            : undefined
        }
      />

      {orderList.items.length === 0 ? (
        <div className="rounded-card bg-white shadow-e1 ring-1 ring-ink-100">
          <EmptyState
            icon={<ReceiptText />}
            title={orderList.totalItems === 0 ? 'No orders yet' : t('order.historyEnd')}
            action={
              orderList.totalItems === 0 ? (
                <Button asChild>
                  <Link to="/">Start shopping</Link>
                </Button>
              ) : (
                <Button asChild variant="outline">
                  <Link to="/account/history">Back to the first page</Link>
                </Button>
              )
            }
          >
            {orderList.totalItems === 0 ? t('order.historyEmpty') : undefined}
          </EmptyState>
        </div>
      ) : (
        <>
          <ul className={cn('grid gap-4 transition-opacity duration-base xl:grid-cols-2', loading && 'opacity-60')} aria-busy={loading || undefined}>
            {orderList.items.map((order, i) => (
              <li key={order.code}>
                <OrderCard order={order} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }} className="h-full" />
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col items-center gap-4">
            <Pagination page={appliedPaginationPage} limit={appliedPaginationLimit} total={orderList.totalItems} />
            <p className="ds-tabular text-small text-ink-500">
              Showing {from}–{to} of {orderList.totalItems}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
