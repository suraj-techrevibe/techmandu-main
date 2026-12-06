import { ActionFunctionArgs, LoaderFunctionArgs, data, redirect } from 'react-router';
import {
  addPaymentToOrder,
  createKhaltiPaymentUrl,
  createStripePaymentIntent,
  getEligiblePaymentMethods,
  getNextOrderStates,
  transitionOrderToState,
} from '~/providers/checkout/checkout';
import {
  Link,
  useActionData,
  useLoaderData,
  useOutletContext,
} from 'react-router';
import { ChevronLeft, CreditCard, Lock } from 'lucide-react';
import { OutletContext } from '~/types';
import { ErrorCode, ErrorResult } from '~/generated/graphql';
import { getActiveOrder } from '~/providers/orders/order';
import { getSessionStorage } from '~/sessions';
import { useTranslation } from 'react-i18next';
import { stripePublishableKey as configuredStripeKey } from '~/env.server';
import { Alert, Button, EmptyState, formatMoney } from '~/components/ds';
import { PaymentMethods } from '~/components/pagoda/checkout/payment';
import { PaymentMarks } from '~/components/pagoda/payment-marks';
import { hasGiftVoucher, isGiftOrder } from '~/utils/lucky-draw';

export async function loader({ params, request }: LoaderFunctionArgs) {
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

  // Lucky-draw gift: the total is 0, so there is nothing to pay. The gift
  // checkout places it from its review step; never offer Khalti, card or QR.
  if (hasGiftVoucher(activeOrder)) {
    return redirect(isGiftOrder(activeOrder) ? '/checkout?step=review' : '/checkout');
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

  return data({
    eligiblePaymentMethods,
    stripePaymentIntent,
    stripePublishableKey,
    stripeError,
    error,
    khaltiStatus,
  });
}

export async function action({ params, request }: ActionFunctionArgs) {
  const body = await request.formData();
  const paymentMethodCode = body.get('paymentMethodCode');
  const paymentNonce = body.get('paymentNonce');
  if (hasGiftVoucher(await getActiveOrder({ request }))) {
    return redirect('/checkout');
  }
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
        return data({ status: false, message });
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
        return data({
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
    error,
    khaltiStatus,
  } = useLoaderData<typeof loader>();
  const { activeOrder } = useOutletContext<OutletContext>();
  const { t } = useTranslation();

  const actionData = useActionData<typeof action>();
  const actionError =
    actionData && 'status' in actionData && actionData.status === false
      ? `${actionData.message}. Please try again, or choose another payment method.`
      : undefined;
  const paymentError =
    actionError ?? getPaymentError(error) ?? getKhaltiError(khaltiStatus);
  const total = formatMoney(
    activeOrder?.totalWithTax ?? 0,
    activeOrder?.currencyCode ?? 'NPR',
  );

  return (
    <section className="rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-7">
      <div className="mb-5 flex items-start justify-between gap-4 sm:mb-6">
        <div>
          <h2 className="font-display text-title-lg text-ink-950">Payment</h2>
          <p className="mt-1 text-body text-ink-600">
            Choose how you&rsquo;d like to pay for your order.
          </p>
        </div>
        <Button asChild variant="ghost" size="sm" className="-mr-2 h-10 shrink-0">
          <Link to="/checkout?step=shipping">
            <ChevronLeft className="h-4 w-4" />
            Back
          </Link>
        </Button>
      </div>

      {paymentError && (
        <div className="mb-5">
          <Alert tone="danger" title={t('checkout.paymentErrorMessage')}>
            {paymentError}
          </Alert>
        </div>
      )}

      {eligiblePaymentMethods.length === 0 ? (
        <EmptyState icon={<CreditCard />} title="No payment methods available">
          No payment methods are available for this order right now. Please
          contact us to complete your purchase.
        </EmptyState>
      ) : (
        <PaymentMethods
          methods={eligiblePaymentMethods}
          orderCode={activeOrder?.code ?? ''}
          total={total}
          stripe={{
            clientSecret: stripePaymentIntent,
            publishableKey: stripePublishableKey,
            error: stripeError,
            errorTitle: t('checkout.stripeError'),
          }}
        />
      )}

      <div className="mt-6 flex flex-col gap-3 border-t border-ink-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-small text-ink-500">
          <Lock className="h-4 w-4 shrink-0" />
          Payments are processed securely by our payment partners.
        </p>
        <PaymentMarks size="sm" />
      </div>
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
