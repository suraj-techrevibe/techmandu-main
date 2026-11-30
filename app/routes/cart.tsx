import { ArrowRight, Lock, ShoppingBag, TicketPercent } from 'lucide-react';
import { useState } from 'react';
import type { MetaFunction } from 'react-router';
import { Link, useOutletContext } from 'react-router';
import { Button, EmptyState, formatMoney, Input, Price, QuantityStepper, RemoveButton } from '~/components/ds';
import { PageHeader, Surface } from '~/components/pagoda/page';
import { PaymentMarks } from '~/components/pagoda/payment-marks';
import { APP_META_TITLE, PLACEHOLDER_IMAGE } from '~/constants';
import { cn } from '~/lib/utils';
import type { OutletContext } from '~/types';
import { lineSaving, orderTotals } from '~/utils/order-totals';
import { useCartPending } from '~/utils/use-cart-pending';

export const meta: MetaFunction = () => [{ title: `Your cart - ${APP_META_TITLE}` }, { name: 'robots', content: 'noindex' }];

export default function CartPage() {
  const { activeOrderFetcher, activeOrder, adjustOrderLine, removeItem } = useOutletContext<OutletContext>();
  const cart = useCartPending();
  const couponAction = activeOrderFetcher.state !== 'idle' ? activeOrderFetcher.formData?.get('action') : null;
  const couponCodeBusy = activeOrderFetcher.state !== 'idle' ? activeOrderFetcher.formData?.get('couponCode') : null;
  const lines = activeOrder?.lines ?? [];
  const count = activeOrder?.totalQuantity ?? 0;
  const currency = activeOrder?.currencyCode ?? 'NPR';

  const [coupon, setCoupon] = useState('');
  // Coupon responses carry an errorMessage but no formAction (cart actions do).
  const fetched = activeOrderFetcher?.data as { errorMessage?: string; formAction?: string } | undefined;
  const couponError = fetched && !fetched.formAction ? fetched.errorMessage : undefined;

  const submitCoupon = (action: 'applyCouponCode' | 'removeCouponCode', code: string) => {
    if (!code.trim()) return;
    activeOrderFetcher.submit({ action, couponCode: code.trim() }, { method: 'post', action: '/api/coupon-code' });
    if (action === 'applyCouponCode') setCoupon('');
  };

  const totals = activeOrder ? orderTotals(activeOrder) : { items: 0, delivery: 0, discounts: [] };

  return (
    <div className="font-text text-ink-900 antialiased">
      <PageHeader
        crumbs={[{ label: 'Cart' }]}
        title="Your cart"
        lede={count ? `${count} item${count === 1 ? '' : 's'} ready when you are.` : undefined}
      />

      <div className={cn('container py-8 sm:py-10', lines.length > 0 && 'pb-28 lg:pb-10')}>
        {lines.length === 0 ? (
          <Surface className="mx-auto max-w-xl">
            <EmptyState
              icon={<ShoppingBag />}
              title="Your cart is empty"
              action={
                <Button asChild size="lg">
                  <Link to="/">
                    Start shopping
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              }
            >
              Find something you love and it will wait for you here.
            </EmptyState>
          </Surface>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-12">
            <section aria-label="Items in your cart" className="min-w-0">
              <ul className="divide-y divide-ink-100 overflow-hidden rounded-card bg-white ring-1 ring-ink-100">
                {lines.map((line, i) => {
                  const href = `/products/${line.productVariant.product.slug}`;
                  return (
                    <li
                      key={line.id}
                      className={cn(
                        'flex animate-rise gap-4 p-4 transition-opacity duration-base sm:gap-6 sm:p-6',
                      )}
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <Link to={href} prefetch="intent" className="h-24 w-24 shrink-0 rounded-[12px] bg-ink-50 p-2 sm:h-28 sm:w-28">
                        <img
                          src={line.featuredAsset?.preview ? `${line.featuredAsset.preview}?preset=small&format=webp` : PLACEHOLDER_IMAGE}
                          alt=""
                          className="h-full w-full object-contain mix-blend-multiply"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Link to={href} prefetch="intent" className="line-clamp-2 text-body-lg font-medium text-ink-900 hover:text-brand-700">
                              {line.productVariant.name}
                            </Link>
                            <p className="ds-tabular mt-1 text-small text-ink-500">
                              {formatMoney(line.unitPriceWithTax, currency)} each
                            </p>
                            {lineSaving(line) > 0 && (
                              <p className="ds-tabular mt-1 text-small font-semibold text-success-700">
                                Promotion −{formatMoney(lineSaving(line), currency)}
                              </p>
                            )}
                          </div>
                          <RemoveButton
                            label={`Remove ${line.productVariant.name}`}
                            onClick={() => removeItem(line.id)}
                            pending={cart.removing(line.id)}
                            className="-mr-2 -mt-1"
                          />
                        </div>
                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                          <QuantityStepper value={line.quantity} min={1} onChange={(q) => adjustOrderLine(line.id, q)} pending={cart.adjusting(line.id)} />
                          <Price amount={line.linePriceWithTax} currency={currency} showSavings={false} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Link to="/" className="mt-6 inline-flex h-10 items-center text-small font-semibold text-brand-700 hover:underline">
                ← Continue shopping
              </Link>
            </section>

            <aside className="space-y-4 lg:sticky lg:top-28">
              <Surface>
                <h2 className="font-display text-title-lg text-ink-950">Order summary</h2>
                <dl className="ds-tabular mt-5 space-y-3 text-body">
                  <Row label={`Subtotal (${count} item${count === 1 ? '' : 's'})`}>{formatMoney(totals.items, currency)}</Row>
                  <Row label="Delivery">
                    {activeOrder?.shippingLines?.length ? (
                      totals.delivery ? formatMoney(totals.delivery, currency) : 'Free'
                    ) : (
                      <span className="text-small text-ink-500">Calculated at checkout</span>
                    )}
                  </Row>
                  {totals.discounts.map((d, i) => (
                    <Row key={`${d.label}-${i}`} label={d.label} className="text-success-700">
                      −{formatMoney(d.amount, currency)}
                    </Row>
                  ))}
                  {(activeOrder?.surcharges ?? []).map((s) => (
                    <Row key={s.id} label={s.description}>
                      {formatMoney(s.priceWithTax, currency)}
                    </Row>
                  ))}
                  <div className="flex items-baseline justify-between gap-4 border-t border-ink-100 pt-4">
                    <dt className="text-body-lg font-semibold text-ink-950">Total</dt>
                    <dd className="font-display text-title-lg text-ink-950">{formatMoney(activeOrder?.totalWithTax ?? 0, currency)}</dd>
                  </div>
                </dl>
                <p className="mt-1 text-small text-ink-500">Taxes included.</p>

                <Button asChild block size="lg" className="mt-6">
                  <Link to="/checkout">
                    <Lock className="h-4 w-4" />
                    Checkout securely
                  </Link>
                </Button>
                <PaymentMarks size="sm" className="mt-5 justify-center" />
              </Surface>

              <Surface className="sm:p-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitCoupon('applyCouponCode', coupon);
                  }}
                >
                  <p className="mb-2 flex items-center gap-2 text-small font-semibold text-ink-900">
                    <TicketPercent className="h-[18px] w-[18px] text-flame-600" />
                    Have a coupon?
                  </p>
                  <div className="flex items-start gap-2">
                    <Input
                      aria-label="Coupon code"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                      placeholder="Enter code"
                      autoComplete="off"
                      fieldClassName="flex-1"
                      className="uppercase tracking-wide"
                    />
                    <Button type="submit" variant="outline" disabled={!coupon.trim()} loading={couponAction === 'applyCouponCode'}>
                      Apply
                    </Button>
                  </div>
                  {couponError && (
                    <p role="alert" className="mt-2 text-small text-danger-600">
                      {couponError}
                    </p>
                  )}
                </form>
                {(activeOrder?.couponCodes ?? []).length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {activeOrder!.couponCodes.map((code) => (
                      <li key={code} className="inline-flex animate-pop items-center gap-1 rounded-full bg-success-50 py-1 pl-3 pr-1 text-small font-semibold text-success-700 ring-1 ring-success-100">
                        {code}
                        <RemoveButton
                          icon="x"
                          size="sm"
                          label={`Remove coupon ${code}`}
                          onClick={() => submitCoupon('removeCouponCode', code)}
                          pending={couponAction === 'removeCouponCode' && couponCodeBusy === code}
                          className="text-success-700 hover:bg-success-100 hover:text-success-800"
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </Surface>
            </aside>

            {/* Phones: total and checkout always in reach. */}
            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 shadow-e3 backdrop-blur lg:hidden">
              <div className="flex items-center gap-4">
                <div className="min-w-0">
                  <p className="text-micro uppercase text-ink-500">Total</p>
                  <p className="ds-tabular font-display text-title text-ink-950">{formatMoney(activeOrder?.totalWithTax ?? 0, currency)}</p>
                </div>
                <Button asChild size="lg" className="flex-1">
                  <Link to="/checkout">
                    <Lock className="h-4 w-4" />
                    Checkout
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', className)}>
      <dt className="text-ink-600">{label}</dt>
      <dd className="text-right font-medium text-ink-900">{children}</dd>
    </div>
  );
}
