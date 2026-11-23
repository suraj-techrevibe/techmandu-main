import { Link, useOutletContext } from '@remix-run/react';
import {
  ArrowRight,
  ChevronLeft,
  ShoppingBag,
  TicketPercent,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { CartLineItem } from '~/components/cart/CartLineItem';
import { CheckoutProgress } from '~/components/checkout/CheckoutProgress';
import { CustomBreadCrumb } from '~/components/CustomBreadCrumb';
import { DynamicPrice } from '~/components/products/DynamicPrice';
import { OutletContext } from '~/types';

const cart = () => {
  const outletContext = useOutletContext<OutletContext>();
  const { activeOrderFetcher, activeOrder } = outletContext;
  const isEmpty = !activeOrder || activeOrder.lines.length === 0;
  const isLoading =
    activeOrderFetcher?.state !== 'idle' &&
    activeOrderFetcher?.state !== undefined;

  const [couponCode, setCouponCode] = useState('');

  const applyCoupon = () => {
    if (couponCode.trim() && activeOrderFetcher) {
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
    setCouponCode('');
  };

  const removeCoupon = (code: string) => {
    if (code.trim() && activeOrderFetcher) {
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

  const itemCount = activeOrder?.totalQuantity ?? 0;
  const discountTotal = (activeOrder?.discounts ?? []).reduce(
    (sum, discount) => sum + Math.abs(discount.amountWithTax),
    0,
  );

  return (
    <div className="container mt-2 pb-12">
      <CustomBreadCrumb items={[{ name: 'My Cart', href: '/cart' }]} />

      <CheckoutProgress current="cart" className="py-6 sm:py-10" />

      {isEmpty ? (
        <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center sm:p-12">
          <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-gray-100 sm:size-24">
            <ShoppingBag className="size-10 text-gray-400 sm:size-12" />
          </div>
          <h3 className="mb-2 text-xl font-semibold text-gray-900">
            Your cart is empty
          </h3>
          <p className="mb-6 text-gray-600">
            Add items to your cart to see them here
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-medium text-white transition-colors hover:bg-[#1a2654]"
          >
            <ChevronLeft className="size-5" />
            Return to Shop
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-8">
          {/* Cart items */}
          <section aria-labelledby="cart-heading" className="min-w-0">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h1
                id="cart-heading"
                className="text-lg font-semibold text-gray-900 sm:text-xl"
              >
                Shopping cart
              </h1>
              <span className="text-sm text-gray-500">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="space-y-3 sm:space-y-4">
              {activeOrder?.lines.map((line) => (
                <CartLineItem
                  key={line.id}
                  line={line}
                  isLoading={isLoading}
                  removeItem={outletContext.removeItem}
                />
              ))}
            </div>

            <Link
              to="/"
              className="mt-6 hidden items-center gap-2 text-sm font-medium text-primary hover:underline lg:inline-flex"
            >
              <ChevronLeft className="size-4" />
              Continue shopping
            </Link>
          </section>

          {/* Summary + coupon */}
          <aside className="space-y-4 sm:space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Order summary
              </h2>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-600">
                    Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                  </dt>
                  <dd className="font-medium text-gray-900">
                    <DynamicPrice priceWithTax={activeOrder?.subTotalWithTax} />
                  </dd>
                </div>

                <div className="flex justify-between gap-4">
                  <dt className="text-gray-600">Shipping</dt>
                  <dd className="text-right font-medium text-gray-900">
                    {activeOrder?.shippingWithTax ? (
                      <DynamicPrice
                        priceWithTax={activeOrder.shippingWithTax}
                      />
                    ) : (
                      <span className="font-normal text-gray-500">
                        Calculated at checkout
                      </span>
                    )}
                  </dd>
                </div>

                {discountTotal > 0 && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-gray-600">Discount</dt>
                    <dd className="font-medium text-green-600">
                      −<DynamicPrice priceWithTax={discountTotal} />
                    </dd>
                  </div>
                )}

                {(activeOrder?.surcharges ?? []).map((surcharge) => (
                  <div
                    key={surcharge.id}
                    className="flex justify-between gap-4"
                  >
                    <dt className="text-gray-600">{surcharge.description}</dt>
                    <dd className="font-medium text-gray-900">
                      <DynamicPrice priceWithTax={surcharge.priceWithTax} />
                    </dd>
                  </div>
                ))}

                <div className="flex items-center justify-between gap-4 border-t border-gray-200 pt-3">
                  <dt className="text-base font-semibold text-gray-900">
                    Total
                  </dt>
                  <dd className="text-lg font-bold text-gray-900">
                    <DynamicPrice priceWithTax={activeOrder?.totalWithTax} />
                  </dd>
                </div>
              </dl>

              <Link
                to="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-center font-semibold text-white transition-colors hover:bg-[#1a2654]"
              >
                Proceed to Checkout
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 lg:hidden"
              >
                <ChevronLeft className="size-4" />
                Continue shopping
              </Link>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-gray-900">
                <TicketPercent className="size-5 text-primary" />
                Coupon code
              </h2>

              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  applyCoupon();
                }}
              >
                <label htmlFor="cart-coupon" className="sr-only">
                  Coupon code
                </label>
                <input
                  id="cart-coupon"
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter a coupon code"
                  autoComplete="off"
                  className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  type="submit"
                  disabled={!couponCode.trim() || isLoading}
                  className="flex-shrink-0 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a2654] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Apply
                </button>
              </form>

              {activeOrder?.couponCodes &&
                activeOrder.couponCodes.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {activeOrder.couponCodes.map((code) => (
                      <li
                        key={code}
                        className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 py-1 pl-3 pr-1 text-sm font-medium text-green-700"
                      >
                        {code}
                        <button
                          type="button"
                          onClick={() => removeCoupon(code)}
                          aria-label={`Remove coupon ${code}`}
                          className="flex size-6 items-center justify-center rounded-full text-green-700 hover:bg-green-100"
                        >
                          <X className="size-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
            </section>
          </aside>
        </div>
      )}
    </div>
  );
};

export default cart;
