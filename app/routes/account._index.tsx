import { useActionData, useLoaderData, useNavigation } from '@remix-run/react';
import { DataFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import { withZod } from '@remix-validated-form/with-zod';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { validationError } from 'remix-validated-form';
import { z } from 'zod';
import { AccountDetailsSection } from '~/components/account/AccountDetailsSection';
import { DeleteAccountSection } from '~/components/account/DeleteAccountSection';
import { PasswordSection } from '~/components/account/PasswordSection';
import { ProfileHeader } from '~/components/account/ProfileHeader';
import { updateCustomer } from '~/providers/account/account';
import { getActiveCustomerDetails } from '~/providers/customer/customer';

enum FormIntent {
  UpdateDetails = 'updateDetails',
  UpdatePassword = 'updatePassword',
  DeleteAccount = 'deleteAccount',
}

export const detailsValidator = withZod(
  z.object({
    firstName: z.string().min(1, { message: 'First name is required' }),
    middleName: z.string().optional(),
    lastName: z.string().min(1, { message: 'Last name is required' }),
    email: z
      .string()
      .min(1, { message: 'Email is required' })
      .email('Must be a valid email'),
    phoneNumber: z.string().optional(),
  }),
);

const passwordValidator = withZod(
  z.object({
    currentPassword: z.string().min(1, { message: 'Current password is required' }),
    newPassword: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters' })
      .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
      .regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' }),
  }),
);

export async function loader({ request }: DataFunctionArgs) {
  const { activeCustomer } = await getActiveCustomerDetails({ request });
  if (!activeCustomer) {
    return redirect('/sign-in');
  }
  return json({ activeCustomer });
}

type FormError = {
  message: string;
  intent?: string;
};

type CustomerUpdatedResponse = {
  customerUpdated: true;
};

function isFormError(err: unknown): err is FormError {
  return (err as FormError).message !== undefined;
}

function isCustomerUpdatedResponse(
  response: unknown,
): response is CustomerUpdatedResponse {
  return (response as CustomerUpdatedResponse).customerUpdated !== undefined;
}

export async function action({ request }: DataFunctionArgs) {
  const body = await request.formData();
  const intent = body.get('intent') as FormIntent | null;

  const formError = (formError: FormError, init?: number | ResponseInit) => {
    return json<FormError>(formError, init);
  };

  if (intent === FormIntent.UpdateDetails) {
    const result = await detailsValidator.validate(body);

    if (result.error) {
      return validationError(result.error);
    }

    const { firstName, middleName, lastName, phoneNumber } = result.data;
    await updateCustomer(
      {
        firstName,
        lastName,
        phoneNumber: phoneNumber || '',
        // Note: middleName would need backend support
      },
      { request },
    );

    return json({
      customerUpdated: true,
    });
  }

  if (intent === FormIntent.UpdatePassword) {
    const result = await passwordValidator.validate(body);

    if (result.error) {
      return validationError(result.error);
    }

    // TODO: Implement password update logic
    // This would need a backend endpoint to handle password changes
    return json({
      passwordUpdated: true,
    });
  }

  if (intent === FormIntent.DeleteAccount) {
    // TODO: Implement account deletion logic
    // This would need a backend endpoint to handle account deletion
    return json({
      accountDeleted: true,
    });
  }

  return formError({ message: 'No valid form intent' }, { status: 401 });
}

export default function AccountDetails() {
  const { activeCustomer } = useLoaderData<typeof loader>();
  const actionDataHook = useActionData<typeof action>();
  const { t } = useTranslation();

  const { firstName, lastName, phoneNumber, emailAddress } = activeCustomer;
  const fullName = `${firstName} ${lastName}`;

  const { state } = useNavigation();
  const [formError, setFormError] = useState<FormError>();
  const [showProfilePictureModal, setShowProfilePictureModal] = useState(false);

  useEffect(() => {
    if (!actionDataHook) {
      return;
    }

    if (isCustomerUpdatedResponse(actionDataHook)) {
      setFormError(undefined);
      return;
    }

    if (isFormError(actionDataHook)) {
      setFormError(actionDataHook);
      return;
    }
  }, [actionDataHook]);

  const handleChangeProfilePicture = () => {
    setShowProfilePictureModal(true);
    // TODO: Implement profile picture upload
  };

  const handleDeleteAccount = () => {
    // TODO: Implement account deletion
    console.log('Delete account requested');
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-[#F1F3FB] rounded-lg border border-gray-200 p-6">
        <ProfileHeader
          name={fullName}
          email={emailAddress}
          phone={phoneNumber || undefined}
          location="Gotikfar, Kathmandu, Nepal"
          onChangeProfilePicture={handleChangeProfilePicture}
        />
      </div>

      {/* Account Details Section */}
      <AccountDetailsSection
        firstName={firstName}
        middleName=""
        lastName={lastName}
        email={emailAddress}
        phoneNumber={phoneNumber || ''}
        validator={detailsValidator}
        isSubmitting={state === 'submitting'}
      />

      {/* Password Section */}
      <PasswordSection
        validator={passwordValidator}
        isSubmitting={state === 'submitting'}
      />

      {/* Delete Account Section */}
      <DeleteAccountSection
        onDeleteAccount={handleDeleteAccount}
        isDeleting={state === 'submitting'}
      />
    </div>
  );
}
