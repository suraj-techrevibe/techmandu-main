import { ArrowRight, BadgeCheck, LinkIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ActionFunctionArgs, Link, LoaderFunctionArgs, redirect, useLoaderData, useSearchParams } from 'react-router';
import { Button } from '~/components/ds';
import { authMeta } from '~/components/pagoda/auth/auth-kit';
import { ResultPanel } from '~/components/pagoda/page';
import { getFixedT } from '~/i18next.server';
import { verifyCustomerAccount } from '~/providers/account/account';

export const meta = () => authMeta('Verify your account');

type LoaderReturnType = {
  success: boolean;
  error?: string;
  headersJson?: string;
};

export async function loader({
  request,
}: LoaderFunctionArgs): Promise<LoaderReturnType> {
  const url = new URL(request.url);
  const token = url.searchParams.get('token');
  if (!token) {
    const t = await getFixedT(request);

    return {
      success: false,
      error: t('common.tokenError'),
    };
  }

  const result = await verifyCustomerAccount({ request }, token);
  if (result.__typename !== 'CurrentUser') {
    return { success: false, error: result.message };
  }

  const headersJson = JSON.stringify(Object.fromEntries(result._headers));
  return { success: true, headersJson };
}

export async function action({ request }: ActionFunctionArgs) {
  const body = await request.formData();
  const headersJson = body.get('headers') as string;
  const redirectTarget = body.get('redirect') as string;

  if (!headersJson) {
    return null;
  }

  const headers = new Headers();
  const headerData = JSON.parse(headersJson);
  Object.keys(headerData).forEach((key) => {
    headers.set(key, headerData[key]);
  });

  return redirect(redirectTarget, { headers });
}

export default function VerifyTokenPage() {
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
        title="We couldn’t verify your account"
        actions={
          <>
            <Button asChild size="lg">
              <Link to="/sign-in">Go to sign in</Link>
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
      icon={<BadgeCheck />}
      title="You’re verified"
      actions={
        // A plain form post so the session cookie from the action lands on a full page load.
        <form method="post" className="w-full sm:w-auto">
          <input type="hidden" name="redirect" value={searchParams.get('redirectTo') || '/'} />
          <input type="hidden" name="headers" value={result.headersJson} />
          <Button ref={btnRef} type="submit" size="lg" block trailingIcon={<ArrowRight className="h-4 w-4" />}>
            Continue now
          </Button>
        </form>
      }
    >
      <p>{t('account.verifyMessage')}</p>
    </ResultPanel>
  );
}
