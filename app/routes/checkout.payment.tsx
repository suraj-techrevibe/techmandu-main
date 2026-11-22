import { DataFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import {
  addPaymentToOrder,
  createKhaltiPaymentUrl,
  createStripePaymentIntent,
  generateBraintreeClientToken,
  getEligiblePaymentMethods,
  getNextOrderStates,
  transitionOrderToState,
} from '~/providers/checkout/checkout';
import { useLoaderData, useOutletContext } from '@remix-run/react';
import { OutletContext } from '~/types';
import { CurrencyCode, ErrorCode, ErrorResult } from '~/generated/graphql';
import { useCurrency } from '~/contexts/currencyContext';
import { StripePayments } from '~/components/checkout/stripe/StripePayments';
import { DummyPayments } from '~/components/checkout/DummyPayments';
import { BraintreeDropIn } from '~/components/checkout/braintree/BraintreePayments';
import { getActiveOrder } from '~/providers/orders/order';
import { getSessionStorage } from '~/sessions';
import { useTranslation } from 'react-i18next';
import { KhaltiPayments } from '~/components/checkout/KhaltiPayments';
import { STRIPE_PUBLISHABLE_KEY } from '~/constants';

export async function loader({ params, request }: DataFunctionArgs) {
  const session = await getSessionStorage().then((sessionStorage) =>
    sessionStorage.getSession(request?.headers.get('Cookie')),
  );
  const activeOrder = await getActiveOrder({ request });

  //check if there is an active order if not redirect to homepage
  if (
    !session ||
    !activeOrder ||
    !activeOrder.active ||
    activeOrder.lines.length === 0
  ) {
    return redirect('/');
  }

  const { eligiblePaymentMethods } = await getEligiblePaymentMethods({
    request,
  });
  const error = session.get('activeOrderError');
  // Set by /payment/callback when the customer comes back from Khalti without paying
  const khaltiStatus = new URL(request.url).searchParams.get('paymentStatus');
  let stripePaymentIntent: string | undefined;
  let stripePublishableKey: string | undefined;
  let stripeError: string | undefined;
  if (
    eligiblePaymentMethods.find(
      (method) => method.isEligible && method.code.includes('stripe'),
    )
  ) {
    if (!STRIPE_PUBLISHABLE_KEY) {
      stripeError = 'Stripe publishable key is not configured';
    } else try {
      const stripePaymentIntentResult = await createStripePaymentIntent({
        request,
      });
      stripePaymentIntent =
        stripePaymentIntentResult.createStripePaymentIntent ?? undefined;
      stripePublishableKey = STRIPE_PUBLISHABLE_KEY;
    } catch (e: any) {
      stripeError = e.message;
    }
  }

  let brainTreeKey: string | undefined;
  let brainTreeError: string | undefined;
  if (
    eligiblePaymentMethods.find(
      (method) => method.isEligible && method.code.includes('braintree'),
    )
  ) {
    try {
      const generateBrainTreeTokenResult = await generateBraintreeClientToken({
        request,
      });
      brainTreeKey =
        generateBrainTreeTokenResult.generateBraintreeClientToken ?? '';
    } catch (e: any) {
      brainTreeError = e.message;
    }
  }
  return json({
    eligiblePaymentMethods,
    stripePaymentIntent,
    stripePublishableKey,
    stripeError,
    brainTreeKey,
    brainTreeError,
    error,
    khaltiStatus,
  });
}

export async function action({ params, request }: DataFunctionArgs) {
  const body = await request.formData();
  const paymentMethodCode = body.get('paymentMethodCode');
  const paymentNonce = body.get('paymentNonce');
  if (typeof paymentMethodCode === 'string') {
    const { nextOrderStates } = await getNextOrderStates({
      request,
    });
    if (nextOrderStates.includes('ArrangingPayment')) {
      const transitionResult = await transitionOrderToState(
        'ArrangingPayment',
        { request },
      );
      if (transitionResult.transitionOrderToState?.__typename !== 'Order') {
        throw new Response('Not Found', {
          status: 400,
          statusText: transitionResult.transitionOrderToState?.message,
        });
      }
    }

    // Khalti: send the customer to Khalti first. The payment is only added to the order
    // by the backend callback once Khalti confirms it, so the order stays active until then.
    if (paymentMethodCode.includes('khalti')) {
      try {
        const { createKhaltiPaymentUrl: paymentUrl } =
          await createKhaltiPaymentUrl({ request });
        return redirect(paymentUrl);
      } catch (e: any) {
        let message = 'Could not start Khalti payment';
        try {
          // graphqlWrapper throws the first GraphQL error serialized as JSON
          message = JSON.parse(e.message).message ?? message;
        } catch { }
        return json({ status: false, message });
      }
    }

    const result = await addPaymentToOrder(
      { method: paymentMethodCode, metadata: { nonce: paymentNonce } },
      { request },
    );

    console.dir({ result }, { depth: Infinity });
    if (result.addPaymentToOrder.__typename === 'Order') {
      if (
        result.addPaymentToOrder.payments?.[0]?.metadata?.public?.paymentUrl
      ) {
        return redirect(
          result.addPaymentToOrder?.payments[0]?.metadata?.public?.paymentUrl,
        );
      }

      if (
        result.addPaymentToOrder.payments?.[0]?.metadata?.public
          ?.staticQrImageUrl &&
        result.addPaymentToOrder.payments?.[0]?.metadata?.public?.orderCode
      ) {
        const imageUrl = encodeURIComponent(
          result.addPaymentToOrder.payments[0].metadata.public.staticQrImageUrl,
        );
        const orderCode =
          result.addPaymentToOrder.payments[0].metadata.public.orderCode;
        const total = result.addPaymentToOrder?.totalWithTax ?? 0;
        return redirect(
          `/qr-payment?imageUrl=${imageUrl}&orderCode=${orderCode}&total=${total}`,
        );
      }

      return redirect(
        `/checkout/confirmation/${result.addPaymentToOrder.code}`,
      );
    } else {
      if (
        result.addPaymentToOrder.errorCode === ErrorCode.PaymentDeclinedError
      ) {
        return json({
          status: false,
          message: result.addPaymentToOrder.message,
        });
      }
      throw new Response('Not Found', {
        status: 400,
        statusText: result.addPaymentToOrder?.message,
      });
    }
  }
}

export default function CheckoutPayment() {
  const {
    eligiblePaymentMethods,
    stripePaymentIntent,
    stripePublishableKey,
    stripeError,
    brainTreeKey,
    brainTreeError,
    error,
    khaltiStatus,
  } = useLoaderData<typeof loader>();
  const { activeOrder } = useOutletContext<OutletContext>();
  const { currency } = useCurrency();
  const { t } = useTranslation();

  const paymentError = getPaymentError(error);

  return (
    <div className="flex flex-col items-center">
      <h2 className='text-4xl'>Payment Method</h2>
      {eligiblePaymentMethods.map((paymentMethod) =>
        paymentMethod.code.includes('braintree') ? (
          <div className="py-3 w-full" key={paymentMethod.id}>
            {brainTreeError ? (
              <div>
                <p className="text-red-700 font-bold">
                  {t('checkout.braintreeError')}
                </p>
                <p className="text-sm">{brainTreeError}</p>
              </div>
            ) : (
              <BraintreeDropIn
                fullAmount={activeOrder?.totalWithTax ?? 0}
                currencyCode={
                  activeOrder?.currencyCode ?? currency
                }
                show={true}
                authorization={brainTreeKey!}
              />
            )}
          </div>
        ) : paymentMethod.code.includes('stripe') ? (
          <div className="py-12" key={paymentMethod.id}>
            {stripeError ? (
              <div>
                <p className="text-red-700 font-bold">
                  {t('checkout.stripeError')}
                </p>
                <p className="text-sm">{stripeError}</p>
              </div>
            ) : (
              <StripePayments
                orderCode={activeOrder?.code ?? ''}
                clientSecret={stripePaymentIntent!}
                publishableKey={stripePublishableKey!}
              ></StripePayments>
            )}
          </div>
        ) : paymentMethod.code.includes('khalti') ||
          paymentMethod.name?.toLowerCase()?.includes('khalti') ? (
          <KhaltiPayments
            key={'khalti'}
            paymentMethod={paymentMethod}
            paymentError={paymentError ?? getKhaltiError(khaltiStatus)}
          />
        ) : (
          <div className="py-12" key={paymentMethod.id}>
            <DummyPayments
              paymentMethod={paymentMethod}
              paymentError={paymentError}
            />
          </div>
        ),
      )}
    </div>
  );
}

function getKhaltiError(khaltiStatus: string | null): string | undefined {
  if (!khaltiStatus) {
    return undefined;
  }
  switch (khaltiStatus) {
    case 'User canceled':
      return 'Khalti payment was cancelled. Your order has not been placed, please try again.';
    case 'Expired':
      return 'Khalti payment expired. Your order has not been placed, please try again.';
    case 'Completed':
      return 'Your Khalti payment was received but we could not confirm your order. Please contact support before paying again.';
    case 'Pending':
      return 'Khalti payment is still pending. Please contact support before paying again.';
    default:
      return 'Khalti payment was not completed. Your order has not been placed, please try again.';
  }
}

function getPaymentError(error?: ErrorResult): string | undefined {
  if (!error || !error.errorCode) {
    return undefined;
  }
  switch (error.errorCode) {
    case ErrorCode.OrderPaymentStateError:
    case ErrorCode.IneligiblePaymentMethodError:
    case ErrorCode.PaymentFailedError:
    case ErrorCode.PaymentDeclinedError:
    case ErrorCode.OrderStateTransitionError:
    case ErrorCode.NoActiveOrderError:
      return error.message;
  }
}
