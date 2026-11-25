import {
  ActionFunctionArgs,
  useActionData,
  useFetcher,
  useLoaderData,
  useNavigation,
} from 'react-router';
import { LoaderFunctionArgs, data, redirect } from 'react-router';
import { withZod } from '@rvf/zod';
import { KeyRound, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { validationError } from '@rvf/react-router';
import { z } from 'zod';
import {
  AvatarSheet,
  DeleteAccountCard,
  DetailsForm,
  EmailSheet,
  PasswordForm,
  ProfileCard,
  Section,
} from '~/components/pagoda/account/profile';
import { AccountHeading, Avatar } from '~/components/pagoda/account/shell';
import {
  requestUpdateCustomerEmailAddress,
  updateCustomer,
  updateCustomerPassword,
} from '~/providers/account/account';
import { getActiveCustomerDetails } from '~/providers/customer/customer';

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
  return data({ activeCustomer });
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
  const { activeCustomer } = useLoaderData<typeof loader>();
  const actionDataHook = useActionData<typeof action>();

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

  return (
    <div className="space-y-6">
      <AccountHeading title="Profile" lede="Your details, email and password." />

      {/* Profile */}
      <Section icon={<UserRound />} title="Personal details">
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
