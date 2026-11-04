import { useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { CheckoutForm } from '~/components/checkout/stripe/CheckoutForm';
import stripeSvg from '~/assets/svgs/payment/stripe.svg';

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
    <div className="flex flex-col items-center py-6 w-full max-w-md">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="group relative bg-white flex items-center justify-start w-full min-w-[280px] px-6 py-4 text-primary font-semibold shadow-lg transition-all duration-300 transform border border-purple-500/20"
      >
        <div className="flex items-center justify-center w-28 h-12 bg-white rounded-lg mr-3 p-1.5 shadow-sm">
          <img
            src={stripeSvg}
            alt="Stripe logo"
            className="w-full h-full object-contain"
          />
        </div>
      </button>

      {open && (
        <div className="w-full mt-6">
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
