import { ArrowRight, LinkIcon, MailCheck } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ActionFunctionArgs, Link, LoaderFunctionArgs, redirect, useLoaderData, useSearchParams } from 'react-router';
import { Button } from '~/components/ds';
import { authMeta } from '~/components/pagoda/auth/auth-kit';
import { ResultPanel } from '~/components/pagoda/page';
import { getFixedT } from '~/i18next.server';
import { updateCustomerEmailAddress } from '~/providers/account/account';

export const meta = () => authMeta('Confirm new email');

type LoaderReturnType = {
  success: boolean;
  error?: string;
};

export async function loader({
  request,
}: LoaderFunctionArgs): Promise<LoaderReturnType> {
  const url = new URL(request.url);
  const token = url.searchParams.get('token');
  const t = await getFixedT(request);

  if (!token) {
    return {
      success: false,
      // Was t('tokenError'), a key that doesn't exist; the string lives under common.
      error: t('common.tokenError'),
    };
  }

  const result = await updateCustomerEmailAddress(token, { request });
  if (result.__typename !== 'Success') {
    return { success: false, error: result.message };
  }
  return { success: true };
}

export async function action({ request }: ActionFunctionArgs) {
  const body = await request.formData();
  const redirectTarget = body.get('redirect') as string;

  return redirect(redirectTarget);
}

export default function VerifyEmailAddressChangeTokenPage() {
  const [searchParams] = useSearchParams();
  const result = useLoaderData<LoaderReturnType>();
  const btnRef = useRef<HTMLButtonElement>(null);
  const { t } = useTranslation();

  useEffect(() => {
    if (!result.success || !btnRef.current) {
      return;
    }

    const submitBtn = btnRef.current;
    const timer = setTimeout(() => submitBtn.click(), 5000);
    return () => clearTimeout(timer);
  }, [result]);

  if (!result.success) {
    return (
      <ResultPanel
        tone="danger"
        icon={<LinkIcon />}
        title="We couldn’t confirm your new email"
        actions={
          <>
            <Button asChild size="lg">
              <Link to="/account">Go to my account</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/">Go home</Link>
            </Button>
          </>
        }
      >
        <p>{result.error}</p>
      </ResultPanel>
    );
  }

  return (
    <ResultPanel
      icon={<MailCheck />}
      title="New email confirmed"
      actions={
        <form method="post" className="w-full sm:w-auto">
          <input type="hidden" name="redirect" value={searchParams.get('redirectTo') || '/'} />
          <Button ref={btnRef} type="submit" size="lg" block trailingIcon={<ArrowRight className="h-4 w-4" />}>
            Continue now
          </Button>
        </form>
      }
    >
      <p>{t('account.verifyEmailMessage')}</p>
    </ResultPanel>
  );
}
