import {
  useStripe,
  useElements,
  PaymentElement,
} from '@stripe/react-stripe-js';
import { FormEvent, useState } from 'react';

export const CheckoutForm = ({ orderCode }: { orderCode: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    // Prevent the default form submission, which would reload the page.
    event.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js has not loaded yet.
      return;
    }

    setSubmitting(true);
    setErrorMessage(undefined);

    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: location.origin + `/checkout/confirmation/${orderCode}`,
      },
    });

    // On success the customer is redirected to return_url, so we only get here on error.
    if (result.error) {
      setErrorMessage(result.error.message);
    }
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <button
        type="submit"
        disabled={!stripe || !elements || submitting}
        className="w-full mt-5 py-3 rounded-xl bg-primary text-white font-semibold transition-colors hover:bg-[#1a2654] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? 'Processing…' : 'Pay now'}
      </button>
      {errorMessage && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}
    </form>
  );
};
