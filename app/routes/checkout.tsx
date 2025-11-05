import { ChevronRightIcon } from '@heroicons/react/24/solid';
import { Outlet, useLoaderData, useLocation, useOutletContext } from '@remix-run/react';
import { CartContents } from '~/components/cart/CartContents';
import { OutletContext } from '~/types';
import { classNames } from '~/utils/class-names';
import { CartTotals } from '~/components/cart/CartTotals';
import { useTranslation } from 'react-i18next';
import { json, LoaderFunctionArgs } from '@remix-run/server-runtime';
import { getLoaylityCouponCodes } from '~/providers/orders/order';
import { CouponCodeSection } from '~/components/CouponCodeSection';

const steps = ['shipping', 'payment', 'confirmation'];

export async function loader({ request }: LoaderFunctionArgs) {
  try {
    const loyaltyCouponCodesResult = await getLoaylityCouponCodes({ request });

    return json({
      loyaltyCouponCodes: loyaltyCouponCodesResult.loyaltyCouponCodes || [],
    });
  } catch (error) {
    console.error('Error loading coupon codes:', error);
    return json({
      loyaltyCouponCodes: [],
    });
  }
}

export default function Checkout() {
  const { loyaltyCouponCodes } = useLoaderData<typeof loader>();
  const outletContext = useOutletContext<OutletContext>();
  const { activeOrder, adjustOrderLine, removeItem } = outletContext;
  const location = useLocation();
  const { t } = useTranslation();

  let state = 'shipping';
  if (location.pathname === '/checkout/payment') {
    state = 'payment';
  } else if (location.pathname.startsWith('/checkout/confirmation')) {
    state = 'confirmation';
  }
  let isConfirmationPage = state === 'confirmation';

  // const appliedCoupons = activeOrder?.discounts
  //   ?.filter(discount => discount.type === 'COUPON')
  //   ?.map(discount => discount.description)
  //   || [];

  return (
    <div className="bg-gray-50">
      <div
        className={classNames(
          isConfirmationPage ? 'lg:max-w-3xl mx-auto' : 'lg:max-w-7xl',
          'max-w-2xl mx-auto pt-8 pb-24 px-4 sm:px-6 lg:px-8',
        )}
      >
        <h2 className="sr-only">{t('cart.checkout')}</h2>
        <nav
          aria-label={t('cart.progress')}
          className="hidden sm:block pb-8 mb-8 border-b"
        >
          <ol role="list" className="flex space-x-4 justify-center">
            {steps.map((step, stepIdx) => (
              <li key={step} className="flex items-center">
                {step === state ? (
                  <span aria-current="page" className="text-primary-600">
                    {t(`checkout.steps.${step}`)}
                  </span>
                ) : (
                  <span>{t(`checkout.steps.${step}`)}</span>
                )}

                {stepIdx !== steps.length - 1 ? (
                  <ChevronRightIcon
                    className="w-5 h-5 text-gray-300 ml-4"
                    aria-hidden="true"
                  />
                ) : null}
              </li>
            ))}
          </ol>
        </nav>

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

              <CartTotals order={activeOrder} />

              {/* Coupon codes section - now below order summary */}
              <CouponCodeSection
                loyaltyCouponCodes={loyaltyCouponCodes}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
