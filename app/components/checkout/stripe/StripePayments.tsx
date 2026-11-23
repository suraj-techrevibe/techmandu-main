import { useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { CheckoutForm } from '~/components/checkout/stripe/CheckoutForm';
import stripeSvg from '~/assets/svgs/payment/stripe.svg';
import { PaymentMethodOption } from '../PaymentMethodOption';

let _stripe: Promise<Stripe | null>;
function getStripe(publishableKey: string) {
  if (!_stripe) {
    _stripe = loadStripe(publishableKey);
  }
  return _stripe;
}

export function StripePayments({
  clientSecret,
  publishableKey,
  orderCode,
}: {
  clientSecret: string;
  publishableKey: string;
  orderCode: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <PaymentMethodOption
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        expanded={open}
        wideLogo
        logo={
          <img
            src={stripeSvg}
            alt="Stripe logo"
            className="h-full w-full object-contain"
          />
        }
        title="Credit / debit card"
        description="Visa, Mastercard and more, processed securely by Stripe."
      />

      {open && (
        <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50/60 p-4 sm:p-5">
          <Elements
            stripe={getStripe(publishableKey)}
            options={{ clientSecret }}
          >
            <CheckoutForm orderCode={orderCode} />
          </Elements>
        </div>
      )}
    </div>
  );
}
