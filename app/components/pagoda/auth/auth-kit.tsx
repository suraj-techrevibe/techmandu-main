import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { GoogleSignInComponent } from '~/components/auth/GoogleSingnInComponent';
import { APP_META_TITLE } from '~/constants';
import { OrDivider } from '../page';

/** Page title for the auth routes. Account pages stay out of the index. */
export function authMeta(title: string) {
  return [{ title: `${title} - ${APP_META_TITLE}` }, { name: 'robots', content: 'noindex, follow' }];
}

/** The "or continue with Google" block that sits under the main form. */
export function GoogleBlock({ googleClientId, redirectTo }: { googleClientId?: string; redirectTo?: string }) {
  if (!googleClientId) return null;
  return (
    <>
      <OrDivider label="or continue with" />
      <GoogleSignInComponent googleClientId={googleClientId} redirectTo={redirectTo} className="w-full" />
    </>
  );
}

/** Quiet text link used in form rows and footers. */
export function AuthLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="rounded-[4px] font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:shadow-focus"
    >
      {children}
    </Link>
  );
}
