import { Link, useFetcher, useSearchParams } from '@remix-run/react';
import { DataFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import { login } from '~/providers/account/account';
import { ErrorResult } from '~/generated/graphql';
import { XCircleIcon } from '@heroicons/react/24/solid';
import { Button } from '~/components/Button';
import { getActiveCustomer } from '~/providers/customer/customer';
import Input from '~/components/Input';
import { useState } from 'react';
import PasswordShowIcon from 'public/assets/icons/PasswordShowIcon';
import PasswordHideIcon from 'public/assets/icons/PasswordHideIcon';
import { Loader2Icon } from 'lucide-react';
import TechManduImage from 'public/assets/images/Hero_Image.png';
import Container from '~/components/Container';

export async function loader({ request }: DataFunctionArgs) {
  const activeCustomer = await getActiveCustomer({ request });
  if (activeCustomer.activeCustomer) {
    return redirect('/');
  }
  return null;
}

export async function action({ params, request }: DataFunctionArgs) {
  const body = await request.formData();
  const email = body.get('email');
  const password = body.get('password');
  if (typeof email === 'string' && typeof password === 'string') {
    const rememberMe = !!body.get('rememberMe');
    const redirectTo = (body.get('redirectTo') || '/account') as string;
    const result = await login(email, password, rememberMe, { request });
    if (result.__typename === 'CurrentUser') {
      return redirect(redirectTo, { headers: result._headers });
    } else {
      return json(result, {
        status: 401,
      });
    }
  }
}

export default function SignInPage() {
  const [searchParams] = useSearchParams();
  const login = useFetcher<ErrorResult>();
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);

  return (
    <div className=" bg-gray-100 flex items-center justify-center  lg:px-8">
      <Container>
        <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden my-12">
          <div className="flex flex-col lg:flex-row">
            <div className="w-full lg:w-1/2 px-20 pt-16 pb-8">
              <h2 className="text-3xl font-bold text-gray-800 text-start mt-2">
                Welcome Back!
              </h2>
              <p className="text-sm text-gray-600 mt-2 text-start">
                Please login to your account to continue.
              </p>

              <login.Form method="post" className="space-y-6">
                <fieldset
                  disabled={login.state !== 'idle'}
                  className="space-y-6"
                >
                  <input
                    type="hidden"
                    name="redirectTo"
                    value={searchParams.get('redirectTo') ?? undefined}
                  />
                  <Input
                    label="Email Address"
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="Enter your email"
                  />
                  <div className="relative">
                    <Input
                      label="Password"
                      id="password"
                      name="password"
                      type={isPasswordVisible ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      placeholder="Enter your password"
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
                    <Link
                      to="/forgot-password"
                      className="text-sm text-primary2 font-medium hover:underline absolute -right-4 lg:right-0 top-0 "
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <Button
                    type="submit"
                    disabled={login.state === 'submitting'}
                    className='block w-full text-center mx-auto bg-primary2 text-white hover:bg-orange-500'
                  >
                    Login
                    {login.state === 'submitting' && (
                      <Loader2Icon className="animate-spin" />
                    )}
                  </Button>
                </fieldset>

                {/* Error Display */}
                {login.data && login.state === 'idle' && (
                  <div className="mt-4 rounded-md bg-red-50 p-4 text-red-700 flex items-start">
                    <XCircleIcon className="h-5 w-5 text-red-400 flex-shrink-0 mr-3" />
                    <div>
                      <h3 className="font-medium">Error</h3>
                      <p>{login.data.message}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center my-6">
                  <div className="flex-grow h-px bg-gray-300"></div>
                  <span className="px-3 text-gray-500 text-sm">or</span>
                  <div className="flex-grow h-px bg-gray-300"></div>
                </div>

                <p className="text-center text-sm text-gray-600 mt-6">
                  Don't have an account?{' '}
                  <Link
                    to="/sign-up"
                    className="font-medium text-primary2 hover:underline"
                  >
                    Register
                  </Link>
                </p>
              </login.Form>
            </div>

            <div className="hidden lg:block w-[707px] h-[707px] px-6 py-4 self-center ">
              <img
                src={TechManduImage}
                alt="Welcome Banner"
                className="h-full w-full object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
