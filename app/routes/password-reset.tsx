import { Lock } from 'lucide-react';
import {
  ActionFunctionArgs,
  data,
  Form,
  Link,
  redirect,
  useActionData,
  useNavigation,
  useSearchParams,
} from 'react-router';
import { Alert, Button, Input } from '~/components/ds';
import { AuthLink, authMeta } from '~/components/pagoda/auth/auth-kit';
import { AuthLayout } from '~/components/pagoda/page';
import { ErrorCode, ErrorResult } from '~/generated/graphql';
import { resetPassword } from '~/providers/account/account';
import { RegisterValidationErrors, validatePasswordResetForm } from '~/utils/registration-helper';

export const meta = () => authMeta('Reset password');

export async function action({ params, request }: ActionFunctionArgs) {
  const url = new URL(request.url);
  const token = url.searchParams.get('token');

  if (!token) {
    return;
  }

  const body = await request.formData();
  const fieldErrors = validatePasswordResetForm(body);

  if (Object.keys(fieldErrors).length !== 0) {
    return fieldErrors;
  }

  const password = body.get('password') as string;

  const result = await resetPassword(token, password);

  if (result.__typename === 'CurrentUser') {
    return redirect('/sign-in');
  } else if (result.__typename === 'PasswordValidationError') {
    const formError: RegisterValidationErrors = {
      form: result.errorCode,
    };
    return data(formError, {
      status: 401,
    });
  } else {
    const resetError: ErrorResult = {
      errorCode: result?.errorCode as ErrorCode,
      message: result?.message as string,
    };
    return data(resetError, {
      status: 401,
    });
  }
}

export default function PasswordResetPage() {
  const actionData = useActionData<RegisterValidationErrors & Partial<ErrorResult>>();
  const [searchParams] = useSearchParams();
  const navigation = useNavigation();
  const submitting = navigation.state === 'submitting' && navigation.formMethod?.toLowerCase() === 'post';
  const hasToken = !!searchParams.get('token');
  const serverError = actionData?.message || actionData?.form;

  return (
    <AuthLayout
      title="Choose a new password"
      lede="Choose a password you’ll remember. You’ll use it the next time you sign in."
      footer={
        <>
          Remembered it? <AuthLink to="/sign-in">Sign in</AuthLink>
        </>
      }
    >
      {!hasToken ? (
        <Alert
          tone="warning"
          title="This reset link is incomplete"
          action={
            <Button asChild size="sm" variant="outline">
              <Link to="/forgot-password">Request a new link</Link>
            </Button>
          }
        >
          Open the link from your email again, or ask for a new one.
        </Alert>
      ) : (
        <Form method="post" className="space-y-5">
          <Input
            label="New password"
            error={actionData?.password}
            hint="At least 8 characters."
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            leadingIcon={<Lock />}
            required
            autoFocus
          />
          <Input
            label="Repeat new password"
            error={actionData?.repeatPassword}
            id="repeatPassword"
            name="repeatPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Type it again"
            leadingIcon={<Lock />}
            required
          />

          {serverError && !submitting && (
            <Alert tone="danger" title="We couldn’t reset your password">
              {serverError}
            </Alert>
          )}

          <Button type="submit" size="lg" block loading={submitting}>
            Reset password
          </Button>
        </Form>
      )}
    </AuthLayout>
  );
}
