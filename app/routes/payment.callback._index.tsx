import { useLoaderData, useNavigate } from '@remix-run/react';
import { Loader2 } from 'lucide-react';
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
    <div className="flex items-center justify-center min-h-[300px] size-full">
      {isLoading ? <ProcessingPayment /> : <Redirecting />}
    </div>
  );
}

function ProcessingPayment() {
  return (
    <div className="flex flex-col gap-6 items-center justify-center">
      <h1>Processing Payment</h1>
      <Loader2 className="animate-spin" />
    </div>
  );
}

function Redirecting() {
  return (
    <div className="flex flex-col gap-6 items-center justify-center">
      <h1>Redirecting to Order Confirmation</h1>
      <Loader2 className="animate-spin" />
    </div>
  );
}
