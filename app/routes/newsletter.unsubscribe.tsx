import { MailCheck, MailX } from 'lucide-react';
import { useEffect } from 'react';
import { Link, LoaderFunctionArgs, useLoaderData, useNavigate } from 'react-router';
import { Button } from '~/components/ds';
import { authMeta } from '~/components/pagoda/auth/auth-kit';
import { ResultPanel } from '~/components/pagoda/page';
import { unSubscribeNewsLetter } from '~/providers/channel/channel';

export const meta = () => authMeta('Newsletter');

type LoaderData = {
    success: boolean;
    message: string;
    alreadyUnsubscribed: boolean;
};

export async function loader({
    request,
}: LoaderFunctionArgs): Promise<LoaderData> {
    const url = new URL(request.url);
    const email = url.searchParams.get('email');

    if (!email) {
        return {
            success: false,
            message:
                'Invalid unsubscribe link. Please contact support if this is an error.',
            alreadyUnsubscribed: false,
        };
    }

    try {
        const data = await unSubscribeNewsLetter({ email }, { request });

        const message = data.removed
            ? 'You have successfully unsubscribed from our newsletter.'
            : 'You were already unsubscribed from our newsletter.';

        return {
            success: data.success,
            message,
            alreadyUnsubscribed: !data.removed,
        };
    } catch (error) {
        console.error('Unsubscribe error:', error);
        return {
            success: false,
            message:
                'There was an error while unsubscribing. Please try again later.',
            alreadyUnsubscribed: false,
        };
    }
}

export default function UnsubscribePage() {
  const { success, message, alreadyUnsubscribed } = useLoaderData<LoaderData>();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => navigate('/'), 5000);
    return () => clearTimeout(timer);
  }, [navigate]);

  let heading = 'You’re unsubscribed';
  if (success && alreadyUnsubscribed) heading = 'Already unsubscribed';
  if (!success) heading = 'Something went wrong';

  return (
    <ResultPanel
      tone={success ? (alreadyUnsubscribed ? 'brand' : 'success') : 'danger'}
      icon={success ? <MailCheck /> : <MailX />}
      title={heading}
      actions={
        <Button asChild size="lg">
          <Link to="/">Go to the homepage</Link>
        </Button>
      }
    >
      <p>{message}</p>
      <p className="mt-3 text-small text-ink-500">We’ll take you to the homepage in a few seconds.</p>
    </ResultPanel>
  );
}
