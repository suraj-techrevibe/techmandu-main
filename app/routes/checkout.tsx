import {
  Outlet,
  ShouldRevalidateFunction,
  useLocation,
  useOutletContext,
  useLoaderData,
  useFetcher,
  useRouteLoaderData,
} from 'react-router';
import { data, LoaderFunctionArgs, redirect } from 'react-router';
import { useEffect, useState } from 'react';
import { Gift, Lock, Ticket } from 'lucide-react';
import { formatMoney, Stepper } from '~/components/ds';
import { CouponField, TechCoinsField } from '~/components/pagoda/checkout/rewards';
import { MobileSummary, OrderSummaryCard, SummaryLines, SummaryTotals } from '~/components/pagoda/checkout/summary';
import { getActiveCustomer } from '~/providers/customer/customer';
import { getActiveOrder, getLoaylityCouponCodes } from '~/providers/orders/order';
import { OutletContext } from '~/types';
import { cn } from '~/lib/utils';
import { GIFT_SIGN_IN_URL, giftOrderProblem, hasGiftVoucher, isGiftOrder } from '~/utils/lucky-draw';
import type { RedeemTechCoinsResponse } from './api.redeem-tech-coins';
import type { loader as confirmationLoader } from './checkout.confirmation.$orderCode';

export const shouldRevalidate: ShouldRevalidateFunction = ({
  nextUrl,
  currentUrl,
}) => {
  if (
    currentUrl.pathname === '/checkout' &&
    nextUrl.pathname === '/checkout/payment'
  ) {
    return true;
  }
  return false;
};

export async function loader({ request }: LoaderFunctionArgs) {
  const { activeCustomer } = await getActiveCustomer({ request });

  // Lucky-draw gift (voucher TEKYSYD): the discount only applies to the
  // winner's account, so a signed-out shopper signs in first. Sign-in keeps the cart.
  if (!new URL(request.url).pathname.startsWith('/checkout/confirmation')) {
    const activeOrder = await getActiveOrder({ request });
    if (giftOrderProblem(activeOrder, !!activeCustomer) === 'signed-out') {
      return redirect(GIFT_SIGN_IN_URL);
    }
  }

  let loyaltyCouponCodes: string[] = [];
  if (activeCustomer) {
    try {
      const couponCodes = await getLoaylityCouponCodes({ request });
      loyaltyCouponCodes = (couponCodes || []).filter(
        (code): code is string => typeof code === 'string',
      );
    } catch (error) {
      console.error('Loader error (loyalty coupons):', error);
    }
  }

  return data({
    loyaltyCouponCodes,
    activeCustomer,
  });
}

const STEPS = ['Shipping', 'Payment', 'Done'];
/** Lucky-draw gift: no payment step (the total is 0), a review instead. */
const GIFT_STEPS = ['Details', 'Review', 'Done'];

export default function Checkout() {
  const { activeCustomer } = useLoaderData<typeof loader>();
  const outletContext = useOutletContext<OutletContext>();
  const { activeOrderFetcher, activeOrder, adjustOrderLine, removeItem } =
    outletContext;
  const techCoinsFetcher = useFetcher<RedeemTechCoinsResponse>();
  const location = useLocation();
  const [techCoinsError, setTechCoinsError] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSubmitted, setCouponSubmitted] = useState(false);
  const [isLoyaltyApplied, setIsLoyaltyApplied] = useState(false);

  const hasCouponApplied =
    (activeOrder?.couponCodes && activeOrder.couponCodes.length > 0) || false;

  const hasLoyaltySurcharge = (activeOrder?.surcharges || []).some((s) =>
    (s.description || '').toLowerCase().includes('loyalty'),
  );

  useEffect(() => {
    setIsLoyaltyApplied(hasLoyaltySurcharge);
  }, [hasLoyaltySurcharge, activeOrderFetcher, techCoinsFetcher]);

  const couponAction =
    activeOrderFetcher.state !== 'idle'
      ? activeOrderFetcher.formData?.get('action')
      : null;
  const couponPending =
    couponAction === 'applyCouponCode'
      ? 'apply'
      : couponAction === 'removeCouponCode'
      ? 'remove'
      : null;

  // /api/coupon-code answers with { activeOrder, errorMessage } on the shared fetcher.
  useEffect(() => {
    if (!couponSubmitted || activeOrderFetcher.state !== 'idle') return;
    setCouponSubmitted(false);
    const message = (activeOrderFetcher.data as { errorMessage?: string } | undefined)?.errorMessage;
    setCouponError(message || null);
  }, [couponSubmitted, activeOrderFetcher.state, activeOrderFetcher.data]);

  const applyCoupon = (couponCode: string) => {
    if (couponCode.trim() && activeOrderFetcher) {
      setCouponError(null);
      setCouponSubmitted(true);
      activeOrderFetcher.submit(
        {
          action: 'applyCouponCode',
          couponCode: couponCode.trim(),
        },
        {
          method: 'post',
          action: '/api/coupon-code',
        },
      );
    }
  };

  const removeCoupon = (code: string) => {
    if (code.trim() && activeOrderFetcher) {
      setCouponError(null);
      setCouponSubmitted(true);
      activeOrderFetcher.submit(
        {
          action: 'removeCouponCode',
          couponCode: code.trim(),
        },
        {
          method: 'post',
          action: '/api/coupon-code',
        },
      );
    }
  };

  // /api/redeem-tech-coins answers with { success, message }. Show failures inline,
  // and refresh the shared order on success so the totals pick up the surcharge.
  useEffect(() => {
    const result = techCoinsFetcher.data;
    if (techCoinsFetcher.state !== 'idle' || !result) return;
    if (result.success === false) {
      setTechCoinsError(result.message);
    } else {
      activeOrderFetcher.load('/api/active-order');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [techCoinsFetcher.state, techCoinsFetcher.data]);

  const redeemTechCoins = (techCoinsInput: string) => {
    setTechCoinsError(null);

    if (!activeCustomer) {
      setTechCoinsError('You must be logged in to use TechCoins.');
      return;
    }

    if (!activeOrder) {
      setTechCoinsError('No active order found.');
      return;
    }

    if (hasCouponApplied) {
      setTechCoinsError('Remove applied coupons before using TechCoins.');
      return;
    }

    const value = Number(techCoinsInput);
    if (!Number.isFinite(value) || value <= 0) {
      setTechCoinsError('Enter a valid number of TechCoins.');
      return;
    }
    if (value % 50 !== 0) {
      setTechCoinsError('You can only use TechCoins in multiples of 50.');
      return;
    }

    techCoinsFetcher.submit(
      {
        action: 'redeemTechCoins',
        coins: value.toString(),
        orderId: activeOrder.id,
      },
      {
        method: 'post',
        action: '/api/redeem-tech-coins',
      },
    );
  };

  const removeTechCoins = () => {
    setTechCoinsError(null);
    if (!activeOrder) {
      setTechCoinsError('No active order found.');
      return;
    }
    techCoinsFetcher.submit(
      {
        action: 'revertTechCoinRedemption',
        orderId: activeOrder.id,
      },
      {
        method: 'post',
        action: '/api/redeem-tech-coins',
      },
    );
  };

  let state = 'shipping';
  if (location.pathname === '/checkout/payment') {
    state = 'payment';
  } else if (location.pathname.startsWith('/checkout/confirmation')) {
    state = 'confirmation';
  }
  const isConfirmationPage = state === 'confirmation';
  const isGift = !isConfirmationPage && hasGiftVoucher(activeOrder);
  // After placing, the cart is empty: the placed order comes from the
  // confirmation page's own loader.
  const confirmed = useRouteLoaderData<typeof confirmationLoader>('routes/checkout.confirmation.$orderCode')?.order;
  const isGiftConfirmation = isConfirmationPage && !!confirmed && !confirmed.active && isGiftOrder(confirmed);
  const giftHeader = isGift || isGiftConfirmation;
  const steps = giftHeader ? GIFT_STEPS : STEPS;
  const stepIndex = isConfirmationPage
    ? steps.length
    : isGift
    ? new URLSearchParams(location.search).get('step') === 'review'
      ? 1
      : 0
    : state === 'shipping'
    ? 0
    : state === 'payment'
    ? 1
    : STEPS.length;
  const hasLines = (activeOrder?.lines?.length ?? 0) > 0;
  const count = activeOrder?.totalQuantity ?? 0;
  const total = formatMoney(activeOrder?.totalWithTax ?? 0, activeOrder?.currencyCode ?? 'NPR');

  const lines = (
    <SummaryLines
      order={activeOrder}
      editable={state === 'shipping' && !isLoyaltyApplied && !isGift}
      removeItem={removeItem}
      adjustOrderLine={adjustOrderLine}
    />
  );
  // Coupon sits in the summary on every step, right above the totals it changes.
  // A gift order says its voucher is applied, without the code: it can't be
  // swapped for another one.
  const coupon = isGift ? (
    <div className="mt-5 flex items-center gap-3 border-t border-ink-100 pt-5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-flame-50 text-flame-700">
        <Ticket className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-small text-ink-500">Gift voucher</p>
        <p className="font-semibold text-ink-900">Applied</p>
      </div>
    </div>
  ) : (
    <div className="mt-5 border-t border-ink-100 pt-5">
      <CouponField
        bare
        codes={activeOrder?.couponCodes ?? []}
        disabled={isLoyaltyApplied}
        pending={couponPending}
        error={couponError}
        onApply={applyCoupon}
        onRemove={removeCoupon}
      />
    </div>
  );
  const totals = <SummaryTotals order={activeOrder} className="mt-5 border-t border-ink-100 pt-5" />;

  return (
    <div className="min-h-[70vh] bg-ink-25 font-text text-ink-900 antialiased">
      <div className="border-b border-ink-100 bg-white">
        <div className="container flex flex-col gap-5 py-5 sm:py-7 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center justify-between gap-4 md:block">
            <h1 className="font-display text-display-lg text-ink-950">
              {isGiftConfirmation ? 'Gift redeemed' : isConfirmationPage ? 'Order confirmation' : isGift ? 'Redeem your gift' : 'Checkout'}
            </h1>
            <p className="flex items-center gap-1.5 text-small font-medium text-ink-500 md:mt-1">
              {giftHeader ? <Gift className="h-3.5 w-3.5" aria-hidden="true" /> : <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
              {giftHeader ? 'Dhyantada Sydney lucky draw' : 'Secure checkout'}
            </p>
          </div>
          <nav aria-label="Checkout progress" className="w-full md:max-w-md">
            <Stepper steps={steps} current={stepIndex} />
          </nav>
        </div>
      </div>

      <div className="container py-6 sm:py-10">
        {isConfirmationPage ? (
          <Outlet context={outletContext} />
        ) : (
          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_440px]">
            {hasLines && (
              <div className="lg:hidden">
                <MobileSummary total={total} count={count}>
                  {lines}
                  {coupon}
                  {totals}
                </MobileSummary>
              </div>
            )}

            {/* On phones the rewards sit above the payment choices; on desktop they join the sticky summary. */}
            <aside className={cn('space-y-4 lg:sticky lg:top-[96px] lg:col-start-2 lg:row-start-1', state !== 'payment' && 'hidden lg:block')}>
              {hasLines && (
                <div className="hidden lg:block">
                  <OrderSummaryCard count={count}>
                    <div className="-mt-2 max-h-[42vh] overflow-y-auto overscroll-contain pr-2 pt-2">{lines}</div>
                    {coupon}
                    {totals}
                  </OrderSummaryCard>
                </div>
              )}
              {state === 'payment' && (
                <>
                  <TechCoinsField
                    signedIn={!!activeCustomer}
                    available={activeCustomer?.availableLoyaltyPoints}
                    applied={isLoyaltyApplied}
                    couponApplied={hasCouponApplied}
                    pending={techCoinsFetcher.state !== 'idle'}
                    error={techCoinsError}
                    onRedeem={redeemTechCoins}
                    onRemove={removeTechCoins}
                  />
                </>
              )}
            </aside>

            <div className="min-w-0 lg:col-start-1 lg:row-start-1">
              <Outlet context={outletContext} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
