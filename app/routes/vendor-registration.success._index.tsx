import { ArrowRight } from 'lucide-react';
import { Link, redirect, type MetaFunction } from 'react-router';
import { Button } from '~/components/ds';
import { ResultPanel } from '~/components/pagoda/page';
import { APP_META_TITLE } from '~/constants';

export const meta: MetaFunction = () => [{ title: `Registration received - ${APP_META_TITLE}` }];

export async function action() {
  return redirect('/');
}

export default function SellerRegistrationSuccessPage() {
  return (
    <ResultPanel
      title="Registration received"
      actions={
        <>
          <Button asChild size="lg" variant="primary">
            <Link to="/">
              Go Home
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/contact">Contact us</Link>
          </Button>
        </>
      }
    >
      Your response has been recorded successfully. Admin will verify and send further information.
    </ResultPanel>
  );
}
