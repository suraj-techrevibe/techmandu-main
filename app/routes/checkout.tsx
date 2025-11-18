import { ChevronRightIcon } from '@heroicons/react/24/solid';
import {
  Outlet,
  ShouldRevalidateFunction,
  useLoaderData,
  useLocation,
  useOutletContext,
} from '@remix-run/react';
import { json, LoaderFunctionArgs } from '@remix-run/server-runtime';
import { useTranslation } from 'react-i18next';
import { CartContents } from '~/components/cart/CartContents';
import { CartTotals } from '~/components/cart/CartTotals';
import { CouponCodeSection } from '~/components/CouponCodeSection';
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

              <CartTotals order={activeOrder as OrderDetailFragment} />

              <CouponCodeSection loyaltyCouponCodes={loyaltyCouponCodes} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
