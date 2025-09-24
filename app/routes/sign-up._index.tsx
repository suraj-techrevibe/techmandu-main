import { Form, Link, useActionData, useSearchParams } from '@remix-run/react';
import { ActionFunctionArgs, DataFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import { registerCustomerAccount } from '~/providers/account/account';
import { XCircleIcon } from '@heroicons/react/24/solid';
import {
  extractRegistrationFormValues,
  RegisterValidationErrors,
  validateRegistrationForm,
} from '~/utils/registration-helper';
import { API_URL, DEMO_API_URL } from '~/constants';
import { useTranslation } from 'react-i18next';
import { getFixedT } from '~/i18next.server';
import { getActiveCustomer } from '~/providers/customer/customer';
import { useState } from 'react';
import Container from '~/components/Container';
import TechManduImage from 'public/assets/images/Hero_Image.png';
import Input from '~/components/Input';
import PasswordShowIcon from 'public/assets/icons/PasswordShowIcon';
import PasswordHideIcon from 'public/assets/icons/PasswordHideIcon';
import { Button } from '~/components/Button';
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

export default function SignUpPage() {
  const [searchParams] = useSearchParams();
  const formErrors = useActionData<RegisterValidationErrors>();
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);

  return (
    <div className="bg-gray-100 flex items-center justify-center  px-4 sm:px-6 lg:px-12">
      <Container>
        <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden my-12">
          <div className=" flex flex-col lg:flex-row">
            {/* Left Side: Banner */}
            <div className=" hidden lg:block  w-[580px] h-[680px] px-6 py-4 self-center">
              <img
                src={TechManduImage}
                alt="naulo"
                className="w-full h-full  rounded-xl object-contain transform transition-transform duration-300 group-hover:scale-125"
              />
            </div>
            {/* right component */}
            <div className="w-full lg:w-2/3 px-12 pt-16 pb-8">
              <h3 className=" text-xl font-bold  py-2 text-gray-900">
                Create your account with us below
              </h3>
              <p className="mt-2 font-medium text-md text-zinc-600 mb-4">
                Already have an account?
                <Link
                  prefetch="intent"
                  to="/sign-in"
                  className="font-medium text-primary2 ml-2 hover:text-primary-500 hover:underline"
                >
                  Login
                </Link>
              </p>

              <Form className="space-y-5" method="post">
                <input
                  type="hidden"
                  name="redirectTo"
                  value={searchParams.get('redirectTo') ?? undefined}
                />
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 ">
                  <Input
                    label="First name *"
                    id="firstName"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    placeholder="ex.John"
                    className="w-full"
                  />
                  <Input
                    label="Last name *"
                    id="lastName"
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    placeholder="ex.Doe"
                    className="w-full"
                  />
                </div>
                <Input
                  label="Email address"
                  error={formErrors?.email}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                />
                <div className="relative">
                  <Input
                    label="Password"
                    error={formErrors?.password}
                    id="password"
                    name="password"
                    autoComplete="current-password"
                    type={isPasswordVisible ? 'text' : 'password'}
                    placeholder="Create your password"
                  />
                  <button
                    type="button"
                    className="absolute top-11 right-4"
                    onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                  >
                    {isPasswordVisible ? (
                      <PasswordShowIcon />
                    ) : (
                      <PasswordHideIcon />
                    )}
                  </button>
                </div>
                <Input
                  label="Phone number"
                  error={formErrors?.phoneNumber}
                  id="phoneNumber"
                  name="phoneNumber"
                  type="text"
                  autoComplete="phone"
                  placeholder="ex: +33"
                />

                <Input
                  label="Repeat password"
                  error={formErrors?.repeatPassword}
                  id="repeatPassword"
                  name="repeatPassword"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Confirm your password"
                />

                {formErrors?.form && (
                  <div className="rounded-md bg-red-50 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <XCircleIcon
                          className="h-5 w-5 text-red-400"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-red-800">
                          We ran into a problem while creating your account!
                        </h3>
                        <p className="text-sm text-red-700 mt-2">
                          {formErrors.form}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  className='block w-full text-center mx-auto bg-primary2 text-white hover:bg-orange-500'
                >
                  Create Account
                </Button>
              </Form>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
