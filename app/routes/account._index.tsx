import {
  ActionFunctionArgs,
  Link,
  useActionData,
  useFetcher,
  useLoaderData,
  useNavigation,
} from 'react-router';
import { LoaderFunctionArgs, data, redirect } from 'react-router';
import { withZod } from '@rvf/zod';
import { ChevronRight, Heart, KeyRound, MapPin, PackageSearch, ReceiptText, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { validationError } from '@rvf/react-router';
import { z } from 'zod';
import { Button, EmptyState } from '~/components/ds';
import { OrderRow } from '~/components/pagoda/account/order';
import {
  AvatarSheet,
  DeleteAccountCard,
  DetailsForm,
  EmailSheet,
  PasswordForm,
  ProfileCard,
  Section,
} from '~/components/pagoda/account/profile';
import { Avatar } from '~/components/pagoda/account/shell';
import { SortOrder } from '~/generated/graphql';
import {
  requestUpdateCustomerEmailAddress,
  updateCustomer,
  updateCustomerPassword,
} from '~/providers/account/account';
import { getActiveCustomerDetails, getActiveCustomerOrderList } from '~/providers/customer/customer';
import { useRootLoader } from '~/utils/use-root-loader';

enum FormIntent {
  UpdateDetails = 'updateDetails',
  UpdatePassword = 'updatePassword',
  DeleteAccount = 'deleteAccount',
  RequestUpdateEmail = 'requestUpdateEmail',
}

export const detailsValidator = withZod(
  z.object({
    firstName: z.string().min(1, { message: 'First name is required' }),
    // middleName: z.string().optional(),
    lastName: z.string().min(1, { message: 'Last name is required' }),
    phoneNumber: z.string().optional(),
  }),
);

const passwordValidator = withZod(
  z.object({
    currentPassword: z
      .string()
      .min(1, { message: 'Current password is required' }),
    newPassword: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters' })
      .regex(/[a-z]/, {
        message: 'Password must contain at least one lowercase letter',
      })
      .regex(/[^A-Za-z0-9]/, {
        message: 'Password must contain at least one special character',
      }),
  }),
);

const emailUpdateValidator = withZod(
  z.object({
    password: z.string().min(1, { message: 'Password is required' }),
    newEmail: z
      .string()
      .min(1, { message: 'Email is required' })
      .email('Must be a valid email'),
  }),
);

export async function loader({ request }: LoaderFunctionArgs) {
  const { activeCustomer } = await getActiveCustomerDetails({ request });
  if (!activeCustomer) {
    return redirect('/sign-in');
  }
  // Latest orders for the overview; a failure here shouldn't break the page.
  const recent = await getActiveCustomerOrderList(
    { take: 3, sort: { createdAt: SortOrder.Desc }, filter: { active: { eq: false } } },
    { request },
  ).catch(() => null);
  const orders = recent?.activeCustomer?.orders;
  return data({
    activeCustomer,
    recentOrders: orders?.items ?? [],
    orderCount: orders?.totalItems ?? 0,
  });
}

type FormError = {
  message: string;
  intent?: string;
};

type CustomerUpdatedResponse = {
  customerUpdated: true;
};

type PasswordUpdatedResponse = {
  passwordUpdated: true;
};

type EmailUpdateRequestedResponse = {
  emailUpdateRequested: true;
  newEmail: string;
};

function isFormError(err: unknown): err is FormError {
  return (err as FormError).message !== undefined;
}

function isCustomerUpdatedResponse(
  response: unknown,
): response is CustomerUpdatedResponse {
  return (response as CustomerUpdatedResponse).customerUpdated !== undefined;
}

function isPasswordUpdatedResponse(
  response: unknown,
): response is PasswordUpdatedResponse {
  return (response as PasswordUpdatedResponse).passwordUpdated !== undefined;
}

export async function action({ request }: ActionFunctionArgs) {
  const body = await request.formData();
  const intent = body.get('intent') as FormIntent | null;

  const formError = (formError: FormError, init?: number | ResponseInit) => {
    return data<FormError>(formError, init);
  };

  if (intent === FormIntent.UpdateDetails) {
    const result = await detailsValidator.validate(body);

    if (result.error) {
      return validationError(result.error);
    }

    const { firstName, /* middleName, */ lastName, phoneNumber } = result.data;
    await updateCustomer(
      {
        firstName,
        lastName,
        phoneNumber: phoneNumber || '',
        // Note: middleName would need backend support
      },
      { request },
    );

    return data({
      customerUpdated: true,
    });
  }

  if (intent === FormIntent.UpdatePassword) {
    const result = await passwordValidator.validate(body);

    if (result.error) {
      return validationError(result.error);
    }

    const { currentPassword, newPassword } = result.data;

    const updatePasswordResult = await updateCustomerPassword(
      {
        currentPassword,
        newPassword,
      },
      { request },
    );

    if (updatePasswordResult.__typename !== 'Success') {
      return formError({
        message: updatePasswordResult.message,
        intent: FormIntent.UpdatePassword,
      });
    }

    return data({
      passwordUpdated: true,
    });
  }

  if (intent === FormIntent.DeleteAccount) {
    return data({
      accountDeleted: true,
    });
  }

  if (intent === FormIntent.RequestUpdateEmail) {
    const result = await emailUpdateValidator.validate(body);

    if (result.error) {
      return validationError(result.error);
    }

    const { password, newEmail } = result.data;

    const requestResult = await requestUpdateCustomerEmailAddress(
      password,
      newEmail,
      { request },
    );

    if (requestResult?.__typename !== 'Success') {
      return formError({
        message: (requestResult as any)?.message || 'Something went wrong',
        intent: FormIntent.RequestUpdateEmail,
      });
    }

    return data({
      emailUpdateRequested: true,
      newEmail,
    });
  }

  return formError({ message: 'No valid form intent' }, { status: 401 });
}

export default function AccountDetails() {
  const { activeCustomer, recentOrders, orderCount } = useLoaderData<typeof loader>();
  const actionDataHook = useActionData<typeof action>();
  const coins = useRootLoader()?.activeCustomer?.activeCustomer?.availableLoyaltyPoints;

  const { firstName, lastName, phoneNumber, emailAddress, id, customFields } =
    activeCustomer;
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || emailAddress;

  const navigation = useNavigation();
  const pendingIntent =
    navigation.state === 'submitting' ? (navigation.formData?.get('intent') as string | null) : null;
  const updateEmailFetcher = useFetcher<
    EmailUpdateRequestedResponse | FormError
  >();

  const [formError, setFormError] = useState<FormError>();
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [detailsSaved, setDetailsSaved] = useState(false);
  const [showProfilePictureModal, setShowProfilePictureModal] = useState(false);
  const [showEmailUpdateModal, setShowEmailUpdateModal] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | undefined>();

  useEffect(() => {
    if (!actionDataHook) {
      return;
    }

    if (isCustomerUpdatedResponse(actionDataHook)) {
      setFormError(undefined);
      setDetailsSaved(true);
      const t = setTimeout(() => setDetailsSaved(false), 3000);
      return () => clearTimeout(t);
    }

    if (isPasswordUpdatedResponse(actionDataHook)) {
      setFormError(undefined);
      setPasswordSuccess(true);
      const t = setTimeout(() => setPasswordSuccess(false), 5000);
      return () => clearTimeout(t);
    }

    if (isFormError(actionDataHook)) {
      setFormError(actionDataHook);
      return;
    }
  }, [actionDataHook]);

  // Close the sheet once the confirmation email is on its way.
  useEffect(() => {
    if (updateEmailFetcher.state === 'idle' && updateEmailFetcher.data) {
      if ('emailUpdateRequested' in updateEmailFetcher.data) {
        setPendingEmail(updateEmailFetcher.data.newEmail);
        setShowEmailUpdateModal(false);
      }
    }
  }, [updateEmailFetcher.state, updateEmailFetcher.data]);

  const emailError =
    updateEmailFetcher.state === 'idle' &&
    updateEmailFetcher.data &&
    'message' in updateEmailFetcher.data &&
    updateEmailFetcher.data.intent === FormIntent.RequestUpdateEmail
      ? updateEmailFetcher.data.message
      : undefined;

  const handleDeleteAccount = () => {
    // TODO: Implement account deletion
    console.log('Delete account requested');
  };

  const quickLinks = [
    { to: '/account/history', label: 'Orders', note: orderCount ? `${orderCount} placed` : 'None yet', icon: ReceiptText },
    { to: '/account/track-order', label: 'Track an order', note: 'By order code', icon: PackageSearch },
    { to: '/account/wishlist', label: 'Wishlist', note: 'Saved for later', icon: Heart },
    { to: '/account/addresses', label: 'Addresses', note: 'For faster checkout', icon: MapPin },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <section className="relative overflow-hidden rounded-card bg-brand-950 p-6 text-white shadow-e2 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_100%_0%,theme(colors.flame.500/0.3),transparent_60%),radial-gradient(60%_80%_at_0%_100%,theme(colors.brand.500/0.4),transparent_60%)]"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="text-micro uppercase text-flame-300">My account</p>
            <h1 className="mt-1 font-display text-display-lg text-white">Namaste, {firstName || fullName}</h1>
            <p className="mt-2 text-body-lg text-brand-100">Your orders, saved items and details, all in one place.</p>
          </div>
          <dl className="flex gap-3">
            <div className="min-w-[112px] rounded-control bg-white/10 px-4 py-3 ring-1 ring-white/10 backdrop-blur">
              <dt className="text-micro uppercase text-brand-200">Orders</dt>
              <dd className="ds-tabular mt-0.5 font-display text-title-lg text-white">{orderCount.toLocaleString('en-IN')}</dd>
            </div>
            {coins != null && (
              <Link to="/tech-coins" className="min-w-[112px] rounded-control bg-white/10 px-4 py-3 ring-1 ring-white/10 backdrop-blur transition-colors hover:bg-white/15">
                <dt className="text-micro uppercase text-flame-300">Tech Coins</dt>
                <dd className="ds-tabular mt-0.5 font-display text-title-lg text-white">{coins.toLocaleString('en-IN')}</dd>
              </Link>
            )}
          </dl>
        </div>
      </section>

      {/* Recent orders */}
      <Section
        icon={<ReceiptText />}
        title="Recent orders"
        aside={
          recentOrders.length > 0 ? (
            <Link to="/account/history" className="flex h-10 items-center gap-1 text-small font-semibold text-brand-700 hover:underline">
              See all <ChevronRight className="h-4 w-4" />
            </Link>
          ) : undefined
        }
      >
        {recentOrders.length === 0 ? (
          <EmptyState
            icon={<ReceiptText />}
            title="No orders yet"
            action={
              <Button asChild variant="outline">
                <Link to="/">Start shopping</Link>
              </Button>
            }
          >
            When you place an order, you can follow it here.
          </EmptyState>
        ) : (
          <ul className="-my-1 divide-y divide-ink-100">
            {recentOrders.map((o, i) => (
              <li key={o.code} className="animate-rise" style={{ animationDelay: `${i * 50}ms` }}>
                <OrderRow order={o} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      {/* Quick links */}
      <nav aria-label="Shortcuts">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {quickLinks.map(({ to, label, note, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                prefetch="intent"
                className="group/q flex h-full flex-col gap-3 rounded-card bg-white p-4 shadow-e1 ring-1 ring-ink-100 transition-[box-shadow,transform] duration-base ease-out-expo hover:-translate-y-0.5 hover:shadow-e2"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-colors group-hover/q:bg-brand-700 group-hover/q:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-body font-semibold text-ink-950">{label}</span>
                  <span className="block text-small text-ink-500">{note}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Profile */}
      <Section icon={<UserRound />} title="Profile">
        <ProfileCard
          name={fullName}
          email={emailAddress}
          phone={phoneNumber}
          pendingEmail={pendingEmail}
          avatar={<Avatar name={fullName} src={customFields?.avatarUrl?.preview} size="lg" />}
          onChangePhoto={() => setShowProfilePictureModal(true)}
          onChangeEmail={() => setShowEmailUpdateModal(true)}
        />
        <div className="mt-6 border-t border-ink-100 pt-6">
          <DetailsForm
            validator={detailsValidator}
            firstName={firstName}
            lastName={lastName}
            phoneNumber={phoneNumber || ''}
            pending={pendingIntent === FormIntent.UpdateDetails}
            saved={detailsSaved}
          />
        </div>
      </Section>

      {/* Password */}
      <Section icon={<KeyRound />} title="Password" lede="Use a long password that's unique to TechMandu.">
        <PasswordForm
          validator={passwordValidator}
          intent={FormIntent.UpdatePassword}
          showRules
          pending={pendingIntent === FormIntent.UpdatePassword}
          error={formError?.intent === FormIntent.UpdatePassword ? formError.message : undefined}
          success={passwordSuccess}
        />
      </Section>

      <DeleteAccountCard onConfirm={handleDeleteAccount} pending={pendingIntent === FormIntent.DeleteAccount} />

      <EmailSheet
        open={showEmailUpdateModal}
        onOpenChange={setShowEmailUpdateModal}
        currentEmail={emailAddress}
        validator={emailUpdateValidator}
        fetcher={updateEmailFetcher as any}
        error={emailError}
      />

      <AvatarSheet
        open={showProfilePictureModal}
        onOpenChange={setShowProfilePictureModal}
        userId={id}
        onSuccess={() => {
          window.location.reload();
        }}
      />
    </div>
  );
}
