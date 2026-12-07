import { Building2, Lock, Mail, Phone, ReceiptText, User } from 'lucide-react';
import { useState } from 'react';
import {
  ActionFunctionArgs,
  data,
  Form,
  Link,
  LoaderFunctionArgs,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
  useSearchParams,
} from 'react-router';
import {
  Alert,
  Button,
  Checkbox,
  Input,
  SegmentedControl,
} from '~/components/ds';
import {
  AuthLink,
  authMeta,
  GoogleBlock,
} from '~/components/pagoda/auth/auth-kit';
import { AuthLayout } from '~/components/pagoda/page';
import { googleClientId } from '~/env.server';
import { registerCustomerAccount } from '~/providers/account/account';
import { getActiveCustomer } from '~/providers/customer/customer';
import {
  extractRegistrationFormValues,
  RegisterValidationErrors,
  validateRegistrationForm,
} from '~/utils/registration-helper';

export const meta = () => authMeta('Create an account');

export async function loader({ request }: LoaderFunctionArgs) {
  const activeCustomer = await getActiveCustomer({ request });
  if (activeCustomer.activeCustomer) {
    return redirect('/');
  }
  return { googleClientId: googleClientId() };
}

export async function action({ request }: ActionFunctionArgs) {
  const body = await request.formData();
  const fieldErrors = validateRegistrationForm(body);
  if (Object.keys(fieldErrors).length !== 0) {
    return fieldErrors;
  }

  const variables = extractRegistrationFormValues(body);
  const result = await registerCustomerAccount({ request }, variables);
  if (result.__typename === 'Success') {
    return redirect('/sign-up/success');
  } else {
    const formError: RegisterValidationErrors = {
      form: result.errorCode,
    };
    return data(formError, { status: 401 });
  }
}

type AccountType = 'personal' | 'business';

export default function SignUp() {
  const { googleClientId } = useLoaderData<typeof loader>();
  const [searchParams] = useSearchParams();
  const formErrors = useActionData<RegisterValidationErrors>();
  const navigation = useNavigation();
  const [accountType, setAccountType] = useState<AccountType>('personal');
  const isBusiness = accountType === 'business';
  const redirectTo = searchParams.get('redirectTo') ?? undefined;
  const submitting =
    navigation.state === 'submitting' &&
    navigation.formMethod?.toLowerCase() === 'post';
  // Controlled, because the DS Input remounts its field when an error appears
  // and an uncontrolled field would lose what the customer typed.
  const [values, setValues] = useState<Record<string, string>>({});
  const bind = (name: string, clean: (v: string) => string = (v) => v) => ({
    value: values[name] ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = clean(e.currentTarget.value);
      setValues((prev) => ({ ...prev, [name]: v }));
    },
  });

  return (
    <AuthLayout
      tabs="sign-up"
      title="Create your account"
      lede="It takes a minute. We’ll email you a link to verify your address."
      footer={
        <>
          Already have an account? <AuthLink to="/sign-in">Sign in</AuthLink>
        </>
      }
    >
      <Form method="post" className="space-y-5">
        <input type="hidden" name="redirectTo" value={redirectTo} />
        {/* The action reads these two, exactly as the old radio buttons posted them. */}
        <input type="hidden" name="accountType" value={accountType} />
        <input
          type="hidden"
          name="isBusiness"
          value={isBusiness ? 'true' : 'false'}
        />

        <div className="space-y-2">
          <p aria-hidden="true" className="text-small font-medium text-ink-800">
            Account type
          </p>
          <SegmentedControl<AccountType>
            label="Account type"
            value={accountType}
            onChange={setAccountType}
            className="[&_button]:h-10"
            options={[
              { value: 'personal', label: 'Personal' },
              { value: 'business', label: 'Business' },
            ]}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="First name"
            id="firstName"
            name="firstName"
            {...bind('firstName')}
            autoComplete="given-name"
            placeholder="John"
            leadingIcon={<User />}
            required
          />
          <Input
            label="Last name"
            id="lastName"
            name="lastName"
            {...bind('lastName')}
            autoComplete="family-name"
            placeholder="Doe"
            leadingIcon={<User />}
            required
          />
        </div>

        {isBusiness && (
          <div
            key="business"
            className="grid animate-rise gap-5 rounded-card bg-ink-25 p-4 ring-1 ring-ink-100"
          >
            <Input
              label="Business name"
              error={formErrors?.bussinessName}
              id="bussinessName"
              name="bussinessName"
              {...bind('bussinessName')}
              autoComplete="organization"
              placeholder="Your company"
              leadingIcon={<Building2 />}
              required
            />
            <Input
              label="VAT/PAN number"
              error={formErrors?.vatpanNumber}
              id="vatpanNumber"
              name="vatpanNumber"
              {...bind('vatpanNumber')}
              autoComplete="off"
              placeholder="VAT or PAN number"
              leadingIcon={<ReceiptText />}
              className="ds-tabular"
              required
            />
          </div>
        )}

        <Input
          label="Email address"
          error={formErrors?.email}
          id="email"
          name="email"
          {...bind('email')}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          leadingIcon={<Mail />}
          required
        />

        <Input
          label="Phone number"
          optional
          error={formErrors?.phoneNumber}
          id="phoneNumber"
          name="phoneNumber"
          {...bind('phoneNumber', (v) => v.replace(/\D/g, '').slice(0, 10))}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          pattern="[0-9]{10}"
          title="Enter a 10-digit phone number"
          placeholder="98XXXXXXXX"
          className="ds-tabular"
          leadingIcon={<Phone />}
        />

        <Input
          label="Password"
          error={formErrors?.password}
          hint="At least 8 characters, with upper and lower case letters, a number and a symbol."
          id="password"
          name="password"
          {...bind('password')}
          type="password"
          autoComplete="new-password"
          placeholder="Create a password"
          leadingIcon={<Lock />}
          required
        />
        <Input
          label="Repeat password"
          error={formErrors?.repeatPassword}
          id="repeatPassword"
          name="repeatPassword"
          {...bind('repeatPassword')}
          type="password"
          autoComplete="new-password"
          placeholder="Type it again"
          leadingIcon={<Lock />}
          required
        />

        <Checkbox
          id="rememberMe"
          name="rememberMe"
          defaultChecked
          label={
            <span className="text-small font-normal text-ink-700">
              I agree to the{' '}
              <Link
                to="/terms"
                className="font-semibold text-brand-700 underline-offset-4 hover:underline"
              >
                Terms &amp; Conditions
              </Link>
            </span>
          }
        />

        {formErrors?.form && (
          <Alert tone="danger" title="We couldn’t create your account">
            {formErrors.form}
          </Alert>
        )}

        <Button type="submit" size="lg" block loading={submitting}>
          Create account
        </Button>
      </Form>

      {/* Google sign-up only makes personal accounts, as before. */}
      {!isBusiness && (
        <GoogleBlock googleClientId={googleClientId} redirectTo={redirectTo} />
      )}
    </AuthLayout>
  );
}
