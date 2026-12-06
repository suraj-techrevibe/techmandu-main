import { Link, useLoaderData, useRevalidator, useFetcher } from 'react-router';
import { LoaderFunctionArgs } from 'react-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getActiveOrder, getOrderByCode } from '~/providers/orders/order';
import type { OrderDetailFragment } from '~/generated/graphql';
import { SearchX, XCircle } from 'lucide-react';
import { Button, EmptyState, PagodaLoader } from '~/components/ds';
import { GiftConfirmation, OrderConfirmation } from '~/components/pagoda/checkout/confirmation';
import { withAreaNames } from '~/utils/area-names.server';
import { isGiftOrder } from '~/utils/lucky-draw';

// Helper function to calculate delivery date range (3-4 days from order placement)
function getDeliveryDateRange(orderDate: string): string {
  const order = new Date(orderDate);
  const startDate = new Date(order);
  const endDate = new Date(order);

  // Add 3 days for start of delivery window
  startDate.setDate(startDate.getDate() + 3);
  // Add 4 days for end of delivery window
  endDate.setDate(endDate.getDate() + 4);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };

  return `${formatDate(startDate)} - ${formatDate(endDate)}`;
}

export async function loader({ params, request }: LoaderFunctionArgs) {
  try {
    const order = await getOrderByCode(params.orderCode!, { request });
    // Lucky-draw gift: the recipient's area, by name.
    const giftAreaName =
      order && isGiftOrder(order) && order.shippingAddress ? (await withAreaNames([order.shippingAddress]))[0]?.areaName ?? null : null;
    return { order, error: false, giftAreaName };
  } catch (ex) {
    // Card payments settle by webhook a moment after the redirect, and
    // Vendure won't look up an unplaced order by code. If it's this shopper's
    // own active order, show it in the "confirming" state; the page polls
    // until the payment lands and the order is placed.
    const active = await getActiveOrder({ request }).catch(() => null);
    if (active?.code === params.orderCode) {
      return { order: { ...(active as OrderDetailFragment), orderPlacedAt: null as string | null }, error: false, giftAreaName: null };
    }
    return { order: null, error: true, giftAreaName: null };
  }
}

export default function CheckoutConfirmation() {
  const { order, error, giftAreaName } = useLoaderData<typeof loader>();
  const revalidator = useRevalidator();
  const [retries, setRetries] = useState(1);
  const { t } = useTranslation();

  const orderNotFound = !order && !error;
  const orderErrored = !order && error;
  const maxRetries = 5;
  const retriesExhausted = retries >= maxRetries;
  const retryTimeout = 2500;

  // Card payments settle by webhook, a moment after the customer lands
  // here: keep checking until the order is placed.
  const [polls, setPolls] = useState(0);
  useEffect(() => {
    if (!order?.active || polls >= 24) return;
    const id = window.setTimeout(() => {
      setPolls((n) => n + 1);
      revalidator.revalidate();
    }, 2500);
    return () => window.clearTimeout(id);
  }, [order?.active, polls]);

  // Once the order is placed it is no longer the active order: reload the
  // shared cart so the header count and drawer empty without a page reload.
  // (Arriving from the Khalti callback doesn't re-run the root loader.)
  const cart = useFetcher({ key: 'active-order' });
  const placed = !!order && !order.active;
  useEffect(() => {
    if (placed) cart.load('/api/active-order');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placed]);

  const retry = () => {
    if (!window) return;
    setRetries(retries + 1);
    window.setTimeout(() => {
      if (retries > maxRetries) return;
      revalidator.revalidate();
    }, retryTimeout);
  };

  useEffect(() => {
    if (orderErrored) {
      retry();
    }
  }, [order]);

  useEffect(() => {
    if (
      revalidator.state === 'idle' &&
      orderErrored &&
      retries <= maxRetries &&
      retries > 1
    ) {
      retry();
    }
  }, [revalidator.state]);

  if (orderNotFound) {
    return (
      <div className="rounded-card bg-white shadow-e1 ring-1 ring-ink-100">
        <EmptyState
          icon={<SearchX />}
          title={t('checkout.orderNotFound')}
          action={
            <Button asChild size="lg">
              <Link to="/">Continue shopping</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (orderErrored && retriesExhausted) {
    return (
      <div className="rounded-card bg-white shadow-e1 ring-1 ring-ink-100">
        <EmptyState
          icon={<XCircle className="text-danger-600" />}
          title={t('checkout.orderErrorTitle')}
          action={
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="outline">
                <Link to="/track-order">Track an order</Link>
              </Button>
              <Button asChild>
                <Link to="/">Continue shopping</Link>
              </Button>
            </div>
          }
        >
          {t('checkout.orderErrorMessage')}
        </EmptyState>
      </div>
    );
  }

  if (orderErrored) {
    return (
      <div aria-live="polite" className="flex min-h-[40vh] flex-col items-center justify-center gap-5 text-center">
        <PagodaLoader />
        <p className="text-body-lg text-ink-600">{t('checkout.orderProcessing')}</p>
      </div>
    );
  }

  if (!order!.active && isGiftOrder(order)) {
    return <GiftConfirmation order={order!} areaName={giftAreaName} />;
  }

  const deliveryDateRange = getDeliveryDateRange(order!.orderPlacedAt ?? new Date().toISOString());

  return <OrderConfirmation order={order!} deliveryDateRange={deliveryDateRange} confirming={order!.active} />;
}
