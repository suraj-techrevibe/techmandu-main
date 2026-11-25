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
import {
  useActionData,
  useLoaderData,
  useOutletContext,
} from '@remix-run/react';
import { Lock, XCircleIcon } from 'lucide-react';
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
import { stripePublishableKey as configuredStripeKey } from '~/env.server';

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
    if (!configuredStripeKey()) {
      stripeError = 'Stripe publishable key is not configured';
    } else
      try {
        const stripePaymentIntentResult = await createStripePaymentIntent({
          request,
        });
        stripePaymentIntent =
          stripePaymentIntentResult.createStripePaymentIntent ?? undefined;
        stripePublishableKey = configuredStripeKey();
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
        } catch {}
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

  const actionData = useActionData<typeof action>();
  const actionError =
    actionData && 'status' in actionData && actionData.status === false
      ? `${actionData.message}. Please try again, or choose another payment method.`
      : undefined;
  const paymentError =
    actionError ?? getPaymentError(error) ?? getKhaltiError(khaltiStatus);

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6">
      <div className="mb-5 sm:mb-6">
        <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
          Payment method
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Choose how you'd like to pay for your order.
        </p>
      </div>

      {paymentError && (
        <div role="alert" className="mb-5 flex gap-3 rounded-xl bg-red-50 p-4">
          <XCircleIcon
            className="h-5 w-5 flex-shrink-0 text-red-400"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-medium text-red-800">
              {t('checkout.paymentErrorMessage')}
            </h3>
            <p className="mt-1 text-sm text-red-700">{paymentError}</p>
          </div>
        </div>
      )}

      {eligiblePaymentMethods.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
          No payment methods are available for this order right now. Please
          contact us to complete your purchase.
        </p>
      ) : (
        <div className="space-y-3">
          {eligiblePaymentMethods.map((paymentMethod) =>
            paymentMethod.code.includes('braintree') ? (
              <div key={paymentMethod.id}>
                {brainTreeError ? (
                  <div className="rounded-xl bg-red-50 p-4">
                    <p className="font-semibold text-red-700">
                      {t('checkout.braintreeError')}
                    </p>
                    <p className="text-sm text-red-700">{brainTreeError}</p>
                  </div>
                ) : (
                  <BraintreeDropIn
                    fullAmount={activeOrder?.totalWithTax ?? 0}
                    currencyCode={activeOrder?.currencyCode ?? currency}
                    show={true}
                    authorization={brainTreeKey!}
                  />
                )}
              </div>
            ) : paymentMethod.code.includes('stripe') ? (
              <div key={paymentMethod.id}>
                {stripeError ? (
                  <div className="rounded-xl bg-red-50 p-4">
                    <p className="font-semibold text-red-700">
                      {t('checkout.stripeError')}
                    </p>
                    <p className="text-sm text-red-700">{stripeError}</p>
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
                key={paymentMethod.id}
                paymentMethod={paymentMethod}
              />
            ) : (
              <DummyPayments
                key={paymentMethod.id}
                paymentMethod={paymentMethod}
              />
            ),
          )}
        </div>
      )}

      <p className="mt-6 flex items-center gap-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
        <Lock className="h-4 w-4 flex-shrink-0" />
        Payments are processed securely by our payment partners.
      </p>
    </section>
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
