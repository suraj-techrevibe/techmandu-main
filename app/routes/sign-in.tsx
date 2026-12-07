import { Lock, Mail } from 'lucide-react';
import {
  ActionFunctionArgs,
  data,
  LoaderFunctionArgs,
  redirect,
  useFetcher,
  useLoaderData,
  useSearchParams,
} from 'react-router';
import { Alert, Button, Checkbox, Input } from '~/components/ds';
import { AuthLink, authMeta, GoogleBlock } from '~/components/pagoda/auth/auth-kit';
import { AuthLayout } from '~/components/pagoda/page';
import { googleClientId } from '~/env.server';
import { ErrorResult } from '~/generated/graphql';
import { login } from '~/providers/account/account';
import { getActiveCustomer } from '~/providers/customer/customer';
import { GIFT_MESSAGES, LUCKY_DRAW_PATH } from '~/utils/lucky-draw';

export const meta = () => authMeta('Sign in');

export async function loader({ request }: LoaderFunctionArgs) {
  const activeCustomer = await getActiveCustomer({ request });
  if (activeCustomer.activeCustomer) {
    return redirect('/');
  }

  return { googleClientId: googleClientId() };
}

export async function action({ params, request }: ActionFunctionArgs) {
  const body = await request.formData();
  const email = body.get('email');
  const password = body.get('password');
  if (typeof email === 'string' && typeof password === 'string') {
    const rememberMe = !!body.get('rememberMe');
    const redirectTo = (body.get('redirectTo') || '/') as string;
    const result = await login(email, password, rememberMe, { request });
    if (result.__typename === 'CurrentUser') {
      return redirect(redirectTo, { headers: result._headers });
    } else {
      return data(result, {
        status: 401,
      });
    }
  }
}

export default function SignInPage() {
  const [searchParams] = useSearchParams();
  const login = useFetcher<ErrorResult>();
  const { googleClientId } = useLoaderData<typeof loader>();
  const redirectTo = searchParams.get('redirectTo') ?? undefined;
  const busy = login.state !== 'idle';
  // Sent here from the lucky-draw gift: the winner has an account set up for them.
  const forGift = !!redirectTo?.startsWith(LUCKY_DRAW_PATH);

  return (
    <AuthLayout
      tabs="sign-in"
      title="Welcome back"
      lede="Sign in to track orders, save your wishlist and check out faster."
      footer={
        <>
          New to TechMandu? <AuthLink to="/sign-up">Create an account</AuthLink>
        </>
      }
    >
      <login.Form method="post">
        <fieldset disabled={busy} className="space-y-5">
          <input type="hidden" name="redirectTo" value={redirectTo} />

          {forGift && (
            <Alert tone="info" title="Redeeming your lucky draw gift?">
              {GIFT_MESSAGES.signIn}
            </Alert>
          )}

          <Input
            label="Email address"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            placeholder="you@example.com"
            leadingIcon={<Mail />}
          />

          <Input
            label="Password"
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Your password"
            leadingIcon={<Lock />}
          />

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <Checkbox id="rememberMe" name="rememberMe" defaultChecked label="Keep me signed in" />
            <span className="text-small">
              <AuthLink to="/forgot-password">Forgot password?</AuthLink>
            </span>
          </div>

          {login.data && login.state === 'idle' && (
            <Alert tone="danger" title="We couldn’t sign you in">
              {login.data.message}
            </Alert>
          )}

          <Button type="submit" size="lg" block loading={busy}>
            Sign in
          </Button>
        </fieldset>
      </login.Form>

      <GoogleBlock googleClientId={googleClientId} redirectTo={redirectTo} />
    </AuthLayout>
  );
}
