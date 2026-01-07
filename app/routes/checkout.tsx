import {
  Outlet,
  ShouldRevalidateFunction,
  useLocation,
  useOutletContext
} from '@remix-run/react';
import { json, LoaderFunctionArgs } from '@remix-run/server-runtime';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import CheckOutCartSelectedIcon from '~/assets/icons/Checkout/CheckOutCartSelectedIcon';
import CheckOutPaymentDisabled from '~/assets/icons/Checkout/CheckOutPaymentDisabled';
import CheckOutPaymentSelectedIcon from '~/assets/icons/Checkout/CheckOutPaymentSelectedIcon';
import CheckOutTruckNotSelectedIcon from '~/assets/icons/Checkout/CheckOutTruckNotSelectedIcon';
import CheckOutTruckSelectedIcon from '~/assets/icons/Checkout/CheckOutTruckSelectedIcon';
import { CartContents } from '~/components/cart/CartContents';
import { CartTotals } from '~/components/cart/CartTotals';
import { CustomBreadCrumb } from '~/components/CustomBreadCrumb';
import { OrderDetailFragment } from '~/generated/graphql';
import { getActiveCustomer } from '~/providers/customer/customer';
import { getLoaylityCouponCodes } from '~/providers/orders/order';
import { OutletContext } from '~/types';
import { classNames } from '~/utils/class-names';

const steps = ['shipping', 'payment', 'confirmation'];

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
  if (!activeCustomer) {
    return { loyaltyCouponCodes: [] };
  }
  try {
    const loyaltyCouponCodes = await getLoaylityCouponCodes({ request });

    return json({
      loyaltyCouponCodes: loyaltyCouponCodes || [],
    });
  } catch (error) {
    console.error('Loader error:', error);
    return { loyaltyCouponCodes: [] };
  }
}

export default function Checkout() {
  const outletContext = useOutletContext<OutletContext>();
  const { activeOrderFetcher, activeOrder, adjustOrderLine, removeItem } = outletContext;
  const location = useLocation();
  const { t } = useTranslation();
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
    setCouponCode('')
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

  let state = 'shipping';
  if (location.pathname === '/checkout/payment') {
    state = 'payment';
  } else if (location.pathname.startsWith('/checkout/confirmation')) {
    state = 'confirmation';
  }
  let isConfirmationPage = state === 'confirmation';

  return (
    <>
      <div className="bg-white">
        <div className={classNames('container pb-4')}>
          <div className="mt-4">
            <CustomBreadCrumb
              items={
                state === 'shipping'
                  ? [{ name: 'Checkout', href: '/checkout' }]
                  : state === 'payment'
                    ? [
                      { name: 'Checkout', href: '/checkout' },
                      { name: 'Payment', href: '/checkout/payment' },
                    ]
                    : [
                      { name: 'Checkout', href: '/checkout' },
                      { name: 'Payment', href: '/checkout/payment' },
                      { name: 'Confirmation', href: '#' },
                    ]
              }
            />
          </div>
          <h2 className="sr-only">{t('cart.checkout')}</h2>
          {isConfirmationPage ? null : (
            <div className="flex items-center justify-center py-[58px] w-full">
              <div className="flex flex-col gap-2 items-center">
                <CheckOutCartSelectedIcon />
                <p className="text-[#8596D8] text-[12px]">Cart</p>
              </div>
              <div className="w-[112px] border border-[#8596D8] self-start mt-9" />
              <div className="flex flex-col gap-2 items-center">
                {state === 'payment' ? (
                  <CheckOutTruckSelectedIcon />
                ) : (
                  <CheckOutTruckNotSelectedIcon />
                )}
                <p
                  className={classNames(
                    'text-[12px]',
                    state === 'payment' ? 'text-[#253574]' : 'text-[#8596D8]',
                  )}
                >
                  Checkout
                </p>
              </div>
              <div
                className={classNames(
                  'w-[112px] border self-start mt-9',
                  state === 'payment' ? 'border-[#8596D8]' : 'border-[#9E9E9E]',
                )}
              />
              <div className="flex flex-col gap-2 items-center">
                {state === 'payment' ? (
                  <CheckOutPaymentSelectedIcon />
                ) : (
                  <CheckOutPaymentDisabled />
                )}
                <p
                  className={classNames(
                    'text-[12px]',
                    state === 'payment' ? 'text-[#253574]' : 'text-[#9E9E9E]',
                  )}
                >
                  Payment
                </p>
              </div>
            </div>
          )}
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
            {/* Left side: Forms */}
            <div className={isConfirmationPage ? 'lg:col-span-2' : ''}>
              <Outlet context={outletContext} />
            </div>

            {/* Right side: Order summary + Coupons */}
            {!isConfirmationPage && (
              <div className="mt-10 lg:mt-0">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  {t('order.summary')}
                </h2>

                <CartContents
                  orderLines={activeOrder?.lines ?? []}
                  currencyCode={activeOrder?.currencyCode!}
                  editable={state === 'shipping'}
                  removeItem={removeItem}
                  adjustOrderLine={adjustOrderLine}
                />

                <CartTotals order={activeOrder as OrderDetailFragment} />

                {/* Coupon Code */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Coupon Code
                  </h3>

                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter a Coupon Code"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                  />

                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="mt-3 w-full py-3 px-4 bg-primary text-white font-semibold rounded-xl hover:bg-[#1a2654] transition-colors"
                  >
                    Apply Coupon
                  </button>

                  <div>
                    {activeOrder?.couponCodes && activeOrder.couponCodes.length > 0 && (
                      <div className="mt-4">
                        <h4 className="text-md font-medium text-gray-900 mb-2">
                          Applied Coupons:
                        </h4>
                        <ul className="space-y-2">
                          {activeOrder.couponCodes.map((code) => (
                            <li
                              key={code}
                              className="flex items-center justify-between bg-gray-100 px-4 py-2 rounded-lg"
                            >
                              <span className="text-gray-900">{code}</span>
                              <button
                                type="button"
                                onClick={() => removeCoupon(code)}
                                className="text-sm text-red-600 hover:underline"
                              >
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
