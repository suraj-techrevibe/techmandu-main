import { MailCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, redirect } from 'react-router';
import { Button } from '~/components/ds';
import { authMeta } from '~/components/pagoda/auth/auth-kit';
import { ResultPanel } from '~/components/pagoda/page';

export const meta = () => authMeta('Account created');

export async function action() {
  return redirect('/');
}

export default function SuccessPage() {
  const { t } = useTranslation();

  return (
    <ResultPanel
      icon={<MailCheck />}
      title="Check your inbox"
      actions={
        <>
          <Button asChild size="lg">
            <Link to="/sign-in">Go to sign in</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/">Keep browsing</Link>
          </Button>
        </>
      }
    >
      <p>{t('account.createdMessage')}</p>
      <p className="mt-3 text-small text-ink-500">Can’t find it? Check your spam or promotions folder.</p>
    </ResultPanel>
  );
}
