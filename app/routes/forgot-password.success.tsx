import { MailCheck } from 'lucide-react';
import { Link, redirect } from 'react-router';
import { Button } from '~/components/ds';
import { authMeta } from '~/components/pagoda/auth/auth-kit';
import { ResultPanel } from '~/components/pagoda/page';

export const meta = () => authMeta('Reset link sent');

export async function action() {
  return redirect('/');
}

export default function SuccessPage() {
  return (
    <ResultPanel
      icon={<MailCheck />}
      title="Reset link sent"
      actions={
        <>
          <Button asChild size="lg">
            <Link to="/sign-in">Back to sign in</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/">Go home</Link>
          </Button>
        </>
      }
    >
      <p>We’ve emailed you a link to reset your password. Follow it to choose a new one.</p>
      <p className="mt-3 text-small text-ink-500">
        Didn’t get it? Check your spam folder, or{' '}
        <Link to="/forgot-password" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
          send it again
        </Link>
        .
      </p>
    </ResultPanel>
  );
}
