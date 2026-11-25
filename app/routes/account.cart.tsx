import { ArrowRight, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLoaderData, useOutletContext } from 'react-router';
import { LoaderFunctionArgs, data, redirect } from 'react-router';
import { Alert, Button, EmptyState, Input, Price, QuantityStepper, formatMoney } from '~/components/ds';
import { SummaryRow } from '~/components/pagoda/account/order';
import { AccountHeading } from '~/components/pagoda/account/shell';
import { Surface } from '~/components/pagoda/page';
import { PLACEHOLDER_IMAGE } from '~/constants';
import { OrderDetailFragment } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import { getActiveCustomerDetails } from '~/providers/customer/customer';
import { getActiveOrder } from '~/providers/orders/order';
import type { OutletContext } from '~/types';

export async function loader({ request }: LoaderFunctionArgs) {
  const { activeCustomer } = await getActiveCustomerDetails({ request });
  if (!activeCustomer) {
    return redirect('/sign-in');
  }

  const activeOrder = await getActiveOrder({ request });

  return data({
    activeCustomer,
    activeOrder,
  });
}

export default function AccountCart() {
  const { activeOrder: loaderActiveOrder } = useLoaderData<typeof loader>();
  const context = useOutletContext<Partial<OutletContext> | undefined>();

  // Shared cart state from root, falling back to this loader's data for SSR.
  const activeOrderFetcher = context?.activeOrderFetcher;
  const activeOrder = (context?.activeOrder ?? loaderActiveOrder) as OrderDetailFragment | undefined | null;
  const adjustOrderLine = context?.adjustOrderLine;
  const removeItem = context?.removeItem;

  const [couponCode, setCouponCode] = useState('');
  const [couponSent, setCouponSent] = useState(false);

  const busy = !!activeOrderFetcher && activeOrderFetcher.state !== 'idle';
  const pendingLine = busy ? activeOrderFetcher?.formData?.get('lineId') : null;
  const couponPending = busy && !!activeOrderFetcher?.formData?.get('couponCode');
  const couponError =
    couponSent && !busy ? ((activeOrderFetcher?.data as { errorMessage?: string } | undefined)?.errorMessage ?? undefined) : undefined;

  useEffect(() => {
    if (!busy && couponSent && !couponError) setCouponSent(false);
  }, [busy, couponSent, couponError]);

  const applyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.trim() && activeOrderFetcher) {
      activeOrderFetcher.submit(
        { action: 'applyCouponCode', couponCode: couponCode.trim() },
        { method: 'post', action: '/api/coupon-code' },
      );
      setCouponSent(true);
    }
    setCouponCode('');
  };

  const removeCoupon = (code: string) => {
    if (code.trim() && activeOrderFetcher) {
      activeOrderFetcher.submit(
        { action: 'removeCouponCode', couponCode: code.trim() },
        { method: 'post', action: '/api/coupon-code' },
      );
    }
  };

  const lines = activeOrder?.lines ?? [];
  const currency = activeOrder?.currencyCode ?? 'NPR';
  const money = (n: number) => formatMoney(n, currency);

  if (!activeOrder || lines.length === 0) {
    return (
      <div>
        <AccountHeading title="Cart" />
        <div className="rounded-card bg-white shadow-e1 ring-1 ring-ink-100">
          <EmptyState
            icon={<ShoppingBag />}
            title="Your cart is empty"
            action={
              <Button asChild>
                <Link to="/">Return to shop</Link>
              </Button>
            }
          >
            Add items to your cart to see them here.
          </EmptyState>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AccountHeading
        title="Cart"
        lede={`${activeOrder.totalQuantity} item${activeOrder.totalQuantity === 1 ? '' : 's'} ready for checkout.`}
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <Surface className="p-0 sm:p-0">
          <ul className="divide-y divide-ink-100">
            {lines.map((line, i) => {
              const pending = pendingLine === line.id;
              const href = `/products/${line.productVariant.product.slug}`;
              return (
                <li
                  key={line.id}
                  className={cn('flex animate-rise gap-4 p-4 transition-opacity duration-base sm:p-5', pending && 'pointer-events-none opacity-50')}
                  style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
                >
                  <Link to={href} className="h-20 w-20 shrink-0 rounded-[12px] bg-ink-50 p-2 sm:h-24 sm:w-24">
                    <img
                      src={line.featuredAsset?.preview ? `${line.featuredAsset.preview}?preset=thumb&format=webp` : PLACEHOLDER_IMAGE}
                      alt=""
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link to={href} className="line-clamp-2 text-body font-medium text-ink-900 hover:text-brand-700">
                          {line.productVariant.name}
                        </Link>
                        <p className="ds-tabular mt-0.5 text-small text-ink-500">{money(line.unitPriceWithTax)} each</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem?.(line.id)}
                        aria-label={`Remove ${line.productVariant.name}`}
                        className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-danger-50 hover:text-danger-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <QuantityStepper value={line.quantity} min={1} onChange={(q) => adjustOrderLine?.(line.id, q)} />
                      <Price amount={line.linePriceWithTax} currency={currency} size="sm" showSavings={false} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Surface>

        <div className="space-y-5 xl:sticky xl:top-28">
          <Surface>
            <h2 className="mb-4 font-display text-title text-ink-950">Summary</h2>
            <dl className="space-y-2.5">
              <SummaryRow label="Subtotal" value={money(activeOrder.subTotalWithTax)} />
              {activeOrder.discounts?.map((d, i) => (
                <SummaryRow key={i} label={d.description || 'Discount'} value={`−${money(Math.abs(d.amountWithTax))}`} tone="success" />
              ))}
              {activeOrder.shippingWithTax > 0 && <SummaryRow label="Delivery" value={money(activeOrder.shippingWithTax)} />}
              <div className="border-t border-ink-100 pt-3">
                <SummaryRow label="Total" value={money(activeOrder.totalWithTax)} strong />
              </div>
            </dl>
            <p className="mt-3 text-small text-ink-500">Taxes included. Delivery is calculated at checkout.</p>
            <Button asChild block size="lg" className="mt-5">
              <Link to="/checkout">
                Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild block variant="ghost" className="mt-2">
              <Link to="/">Keep shopping</Link>
            </Button>
          </Surface>

          <Surface>
            <h2 className="mb-4 font-display text-title text-ink-950">Coupon code</h2>
            <form onSubmit={applyCoupon} className="flex items-start gap-2">
              <Input
                aria-label="Coupon code"
                name="couponCode"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Enter a code"
                autoComplete="off"
                autoCapitalize="characters"
                leadingIcon={<Tag />}
                fieldClassName="flex-1"
                className="uppercase"
              />
              <Button type="submit" variant="secondary" loading={couponPending} disabled={!couponCode.trim()}>
                Apply
              </Button>
            </form>
            {couponError && (
              <div className="mt-3">
                <Alert tone="danger" title="That code didn't work">
                  {couponError}
                </Alert>
              </div>
            )}
            {activeOrder.couponCodes?.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {activeOrder.couponCodes.map((code) => (
                  <li key={code} className="flex h-10 items-center gap-1 rounded-full bg-success-50 pl-3.5 pr-0.5 text-small font-semibold text-success-700 ring-1 ring-success-100">
                    <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="uppercase">{code}</span>
                    <button
                      type="button"
                      onClick={() => removeCoupon(code)}
                      aria-label={`Remove coupon ${code}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-success-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Surface>
        </div>
      </div>
    </div>
  );
}
