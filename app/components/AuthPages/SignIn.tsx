// ...existing code...
import { Link, useSearchParams } from '@remix-run/react';
import React, { useEffect, useState } from 'react'
import { useFetcher, useLocation, useNavigate } from 'react-router-dom';
import { ErrorResult } from 'remix-validated-form';
import Container from '../Container';
import Input from '../Input';
import { XCircleIcon } from 'lucide-react';
import { Button } from '../Button';
import { ArrowPathIcon } from '@heroicons/react/24/outline';
import PasswordShowIcon from '~/assets/icons/PasswordShowIcon';
import PasswordHideIcon from '~/assets/icons/PasswordHideIcon';

const SignIn = () => {
  const [searchParams] = useSearchParams();
  const login = useFetcher<ErrorResult>();
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);

  const fetcher = useFetcher<{ success: boolean; message: string }>();

  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [activeTab, setActiveTab] = useState<'sign-in' | 'sign-up'>(
    pathname.includes('sign-up') ? 'sign-up' : 'sign-in',
  );

  const handleTabChange = (tab: 'sign-in' | 'sign-up') => {
    setActiveTab(tab);
    navigate(tab === 'sign-in' ? '/sign-in' : '/sign-up');
  };

  useEffect(() => {
    if (pathname.includes('sign-up')) {
      setActiveTab('sign-up');
    } else {
      setActiveTab('sign-in');
    }
  }, [pathname]);

  return (
    <Container>
      <div className="flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Tabs */}
            <div className="flex bg-white">
              <button
                onClick={() => handleTabChange('sign-in')}
                className={`flex-1 text-sm font-medium py-3 ${activeTab === 'sign-in' ? 'text-primary border-b-2 border-primary' : 'text-gray-600 hover:text-primary'}`}
              >
                Log in
              </button>
              <button
                onClick={() => handleTabChange('sign-up')}
                className={`flex-1 text-sm font-medium py-3 ${activeTab === 'sign-up' ? 'text-primary border-b-2 border-primary' : 'text-gray-600 hover:text-primary'}`}
              >
                Sign up
              </button>
            </div>

            <div className="p-8">
              <h2 className="text-2xl font-semibold text-gray-900 text-center mb-6">Login to Techmandu</h2>

              <div className="space-y-4">
                <login.Form method="post">
                  <fieldset disabled={login.state !== 'idle'} className="space-y-4">
                    <input
                      type="hidden"
                      name="redirectTo"
                      value={searchParams.get('redirectTo') ?? undefined}
                    />
                    <div className="space-y-3">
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
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 ">
                        <input
                          type="checkbox"
                          id="rememberMe"
                          name="rememberMe"
                          className="h-4 w-4 text-gray-800 focus:outline-none focus:ring-0"
                          defaultChecked
                        />
                        <label
                          htmlFor="rememberME"
                          className="text-sm text-gray-700"
                        >
                          Keep me logged in
                        </label>
                      </div>
                      <Link
                        to="/forgot-password"
                        className="text-sm text-primary hover:underline"
                      >
                        Forgot Password ?
                      </Link>
                    </div>

                    {login.data && login.state === 'idle' && (
                      <div className="rounded-md bg-red-50 p-3">
                        <div className="flex">
                          <div className="flex-shrink-0">
                            <XCircleIcon
                              className="h-5 w-5 text-red-400"
                              aria-hidden="true"
                            />
                          </div>
                          <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">
                              We ran into a problem signing you in!
                            </h3>
                            <p className="text-sm text-red-700 mt-1">
                              {login.data.message}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div>
                      <Button type="submit" className="w-full bg-primary text-white !rounded-md py-3">
                        <span className="flex gap-3 items-center justify-center">
                          {login.state !== 'idle' && (
                            <ArrowPathIcon className="animate-spin h-5 w-5 text-white" />
                          )}
                          Login
                        </span>
                      </Button>
                    </div>
                  </fieldset>
                </login.Form>

                <div className="flex items-center gap-3 py-3">
                  <div className="flex-1 border-t border-gray-200" />
                  <div className="text-sm text-gray-400">Or Log In With</div>
                  <div className="flex-1 border-t border-gray-200" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    className="w-full flex items-center justify-center gap-2 border border-primary text-primary rounded-md py-2"
                    aria-label="Login with Google"
                  >
                    <span className="font-medium">G</span>
                    Google
                  </button>
                  <button
                    type="button"
                    className="w-full flex items-center justify-center gap-2 border border-primary text-primary rounded-md py-2"
                    aria-label="Login with Facebook"
                  >
                    <span className="font-medium">f</span>
                    Facebook
                  </button>
                </div>

                <p className="text-center text-sm text-gray-600 mt-4">
                  Don't have an account? <Link to="/sign-up" className="text-primary hover:underline"> Sign up</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}

export default SignIn