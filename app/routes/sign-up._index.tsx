import { useActionData, useSearchParams } from '@remix-run/react';
import { ActionFunctionArgs, DataFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import { useState } from 'react';
import SignUpPage from '~/components/AuthPages/SignUp';
import { registerCustomerAccount } from '~/providers/account/account';
import { getActiveCustomer } from '~/providers/customer/customer';
import {
  extractRegistrationFormValues,
  RegisterValidationErrors,
  validateRegistrationForm,
} from '~/utils/registration-helper';
export async function loader({ request }: DataFunctionArgs) {
  const activeCustomer = await getActiveCustomer({ request });
  if (activeCustomer.activeCustomer) {
    return redirect('/');
  }
  return null;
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
    return json(formError, { status: 401 });
  }
}

export default function SignUp() {
  const [searchParams] = useSearchParams();
  const formErrors = useActionData<RegisterValidationErrors>();
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);

  return(
    <SignUpPage />
  )
}
