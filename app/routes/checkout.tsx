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
import CheckOutCartSelectedIcon from '~/assets/icons/Checkout/CheckOutCartSelectedIcon';
import CheckOutPaymentDisabled from '~/assets/icons/Checkout/CheckOutPaymentDisabled';
import CheckOutPaymentSelectedIcon from '~/assets/icons/Checkout/CheckOutPaymentSelectedIcon';
import CheckOutTruckNotSelectedIcon from '~/assets/icons/Checkout/CheckOutTruckNotSelectedIcon';
import CheckOutTruckSelectedIcon from '~/assets/icons/Checkout/CheckOutTruckSelectedIcon';
import { CartContents } from '~/components/cart/CartContents';
import { CartTotals } from '~/components/cart/CartTotals';
import { CouponCodeSection } from '~/components/CouponCodeSection';
import NewsLetter from '~/components/NewsLetter/NewsLetter';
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
    <>
      <div className="bg-gray-50">
        <div className={classNames('container pb-24')}>
          <h2 className="sr-only">{t('cart.checkout')}</h2>
          <nav aria-label={t('cart.progress')} className="hidden sm:block">
            <ol
              role="list"
              className="flex space-x-4 justify-start text-[#717171]"
            >
              {steps.map((step, stepIdx) => (
                <li key={step} className="flex items-center">
                  {step === state ? (
                    <span aria-current="page" className="text-[#717171]">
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
      <div className="container">
        <NewsLetter />
      </div>
    </>
  );
}
