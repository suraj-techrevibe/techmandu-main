import { useLoaderData, useNavigate } from 'react-router';
import { PagodaLoader } from '~/components/ds';
import { useEffect, useState } from 'react';
import { publicBackendUrl } from '~/env.server';

export async function loader() {
  return { khaltiUrl: publicBackendUrl('/payment/callback') };
}

export default function KhaltiVerification() {
  const { khaltiUrl } = useLoaderData<typeof loader>();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const queryString = window.location.search;
    const urlSearchParams = new URLSearchParams(queryString);
    if (urlSearchParams.size === 0) {
      navigate('/checkout/failure');
      return;
    }
    // The order stays active when the customer doesn't pay, so send them back to retry
    const backToPayment = (khaltiStatus?: string | null) =>
      navigate(
        `/checkout/payment?paymentStatus=${encodeURIComponent(
          khaltiStatus || 'Failed',
        )}`,
        { replace: true },
      );

    // Khalti's own status in the redirect; anything but Completed means nothing was paid
    const redirectStatus = urlSearchParams.get('status');
    if (redirectStatus && redirectStatus !== 'Completed') {
      backToPayment(redirectStatus);
      return;
    }

    const url = khaltiUrl + `?${urlSearchParams.toString()}`;
    async function handleCallback() {
      try {
        setIsLoading(true);
        const response = await fetch(url);
        const data: {
          status: boolean;
          orderCode?: string;
          khaltiStatus?: string | null;
        } = await response.json();
        if (data.status) {
          const orderCode =
            data.orderCode ?? urlSearchParams.get('purchase_order_id');
          return navigate(`/checkout/confirmation/${orderCode}`, {
            replace: true,
          });
        }
        backToPayment(data.khaltiStatus);
      } catch (e) {
        console.error(e);
        backToPayment(redirectStatus);
      } finally {
        setIsLoading(false);
      }
    }
    handleCallback();
  }, []);

  return (
    <div className="bg-ink-25 font-text text-ink-900 antialiased">
      <div className="container flex min-h-[60vh] items-center justify-center py-12">
        <div
          aria-live="polite"
          className="flex w-full max-w-md animate-rise flex-col items-center rounded-sheet bg-white px-8 py-12 text-center shadow-e2 ring-1 ring-ink-100"
        >
          <PagodaLoader label={isLoading ? 'Confirming payment' : 'Redirecting'} />
          <h1 className="mt-6 font-display text-title-lg text-ink-950">
            {isLoading ? 'Confirming your Khalti payment' : 'Taking you to your order'}
          </h1>
          <p className="mt-2 text-body text-ink-600">
            Please keep this page open while we check with Khalti.
          </p>
        </div>
      </div>
    </div>
  );
}
