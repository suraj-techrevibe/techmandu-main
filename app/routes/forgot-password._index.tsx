import { Mail } from 'lucide-react';
import { ActionFunctionArgs, data, Form, Link, redirect, useActionData, useNavigation } from 'react-router';
import { Alert, Button, Input } from '~/components/ds';
import { AuthLink, authMeta } from '~/components/pagoda/auth/auth-kit';
import { AuthLayout } from '~/components/pagoda/page';
import { ErrorCode, ErrorResult } from '~/generated/graphql';
import { requestPasswordReset } from '~/providers/account/account';

export const meta = () => authMeta('Forgot password');

export async function action({ params, request }: ActionFunctionArgs) {
  const body = await request.formData();
  const email = body.get('email');
  if (typeof email === 'string') {
    const result = await requestPasswordReset(email);
    if (result?.__typename === 'Success') {
      return redirect('/forgot-password/success');
    } else {
      const requestResetError: ErrorResult = {
        errorCode: result?.errorCode as ErrorCode,
        message: result?.message as string,
      };
      return data(requestResetError, {
        status: 401,
      });
    }
  }
  return data({ message: 'Email is required' }, { status: 400 });
}

export default function ForgotPasswordPage() {
  const actionData = useActionData<ErrorResult>();
  const navigation = useNavigation();
  const submitting = navigation.state === 'submitting' && navigation.formMethod?.toLowerCase() === 'post';

  return (
    <AuthLayout
      title="Forgot your password?"
      lede="Enter the email on your TechMandu account and we’ll send you a link to reset it."
      footer={
        <div className="space-y-2">
          <p>
            Remembered it? <AuthLink to="/sign-in">Sign in</AuthLink>
          </p>
          <p>
            Still stuck?{' '}
            <AuthLink to="/contact">Contact customer service</AuthLink> and we’ll help you get back in.
          </p>
        </div>
      }
    >
      <Form method="post" className="space-y-5">
        <Input
          label="Email address"
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          autoFocus
          placeholder="you@example.com"
          leadingIcon={<Mail />}
        />

        {actionData?.message && !submitting && (
          <Alert tone="danger" title="We couldn’t send the link">
            {actionData.message}
          </Alert>
        )}

        <Button type="submit" size="lg" block loading={submitting}>
          Send reset link
        </Button>

        <p className="text-center text-small text-ink-600">
          No account yet?{' '}
          <Link to="/sign-up" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
            Create one
          </Link>
        </p>
      </Form>
    </AuthLayout>
  );
}
