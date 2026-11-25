import { KeyRound } from 'lucide-react';
import { useActionData, useNavigation } from 'react-router';
import { ActionFunctionArgs, data } from 'react-router';
import { withZod } from '@rvf/zod';
import { useEffect, useState } from 'react';
import { validationError } from '@rvf/react-router';
import { z } from 'zod';
import { PasswordForm, Section } from '~/components/pagoda/account/profile';
import { AccountHeading } from '~/components/pagoda/account/shell';
import { updateCustomerPassword } from '~/providers/account/account';
import {
  isErrorResult,
  isValidationErrorResponseData,
} from '~/utils/validation-helper';

export const validator = withZod(
  z
    .object({
      currentPassword: z.string().min(1, { message: 'Password is required' }),
      newPassword: z.string().min(1, { message: 'Password is required' }),
      confirmPassword: z.string().min(1, { message: 'Password is required' }),
    })
    .refine(
      ({ newPassword, confirmPassword }) => newPassword === confirmPassword,
      {
        path: ['confirmPassword'],
        message: 'Passwords must match',
      },
    ),
);

export async function action({ request }: ActionFunctionArgs) {
  const body = await request.formData();

  const result = await validator.validate(body);
  if (result.error) {
    return validationError(result.error);
  }

  const { currentPassword, newPassword } = result.data;

  const res = await updateCustomerPassword(
    { currentPassword, newPassword },
    { request },
  );

  if (res.__typename !== 'Success') {
    return data(res, { status: 401 });
  }

  return data(res);
}

export default function AccountPassword() {
  const [isSaved, setIsSaved] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const actionDataHook = useActionData<typeof action>();
  const { state } = useNavigation();

  useEffect(() => {
    if (isValidationErrorResponseData(actionDataHook)) {
      // field errors are shown inline
      return;
    }

    if (isErrorResult(actionDataHook)) {
      setErrorMessage(actionDataHook.message);
      setIsSaved(false);
      return;
    }

    if (actionDataHook?.success) {
      setErrorMessage(undefined);
      setIsSaved(true);
    }
  }, [actionDataHook]);

  return (
    <div>
      <AccountHeading
        back={{ to: '/account', label: 'Overview' }}
        title="Change password"
        lede="Use a long password that's unique to TechMandu."
      />
      <Section icon={<KeyRound />} title="Password">
        <PasswordForm
          validator={validator}
          withConfirm
          pending={state === 'submitting'}
          error={errorMessage}
          success={isSaved}
        />
      </Section>
    </div>
  );
}
