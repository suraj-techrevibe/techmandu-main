import { XCircleIcon } from '@heroicons/react/24/solid';

import {
  Form,
  Link,
  useActionData,
  useFetcher,
  useLocation,
  useNavigate,
  useSearchParams,
} from '@remix-run/react';
import { useEffect, useState } from 'react';
import Container from '~/components/Container';
import Input from '~/components/Input';

import {
  RegisterValidationErrors
} from '~/utils/registration-helper';
import { Button } from '../Button';
import PasswordShowIcon from '~/assets/icons/PasswordShowIcon';
import PasswordHideIcon from '~/assets/icons/PasswordHideIcon';

export default function SignUpPage() {
  const [searchParams] = useSearchParams();
  const formErrors = useActionData<RegisterValidationErrors>();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [activeTab, setActiveTab] = useState<'sign-in' | 'sign-up'>(
    pathname.includes('sign-up') ? 'sign-up' : 'sign-in',
  );
  const [isAccountTypePersonal, setIsAccountTypePersonal] = useState<boolean>(true);
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);
  const [isPasswordRepeatVisible, setIsPasswordRepeatVisible] = useState<boolean>(false);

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
              <h2 className="text-2xl font-semibold text-gray-900 text-center mb-6">Create your account</h2>

              <Form className="space-y-4" method="post">
                <input
                  type="hidden"
                  name="redirectTo"
                  value={searchParams.get('redirectTo') ?? undefined}
                />

                <Input
                  label="Email address"
                  error={formErrors?.email}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                />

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

                <Input
                  label="Phone number"
                  error={formErrors?.phoneNumber}
                  id="phoneNumber"
                  name="phoneNumber"
                  type="text"
                  autoComplete="phone"
                  placeholder="ex: 9876543210"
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
                <div className="relative">


                  <Input
                    label="Repeat password"
                    error={formErrors?.repeatPassword}
                    id="repeatPassword"
                    name="repeatPassword"
                    type={isPasswordRepeatVisible ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    className="absolute top-11 right-4 "
                    onClick={() => setIsPasswordRepeatVisible(!isPasswordRepeatVisible)}
                  >
                    {isPasswordRepeatVisible ? (
                      <PasswordShowIcon />
                    ) : (
                      <PasswordHideIcon />
                    )}
                  </button>
                </div>

                {formErrors?.form && (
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
                          We ran into a problem while creating your account!
                        </h3>
                        <p className="text-sm text-red-700 mt-1">
                          {formErrors.form}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <p className="text-sm text-gray-500">What type of customer are you?</p>

                  <div className="inline-flex items-center gap-2 rounded-full bg-transparent p-1">
                    <label
                      className={`cursor-pointer relative inline-flex items-center justify-center px-6 py-2 rounded-full text-sm font-medium transition
                        ${isAccountTypePersonal ? 'bg-primary text-white shadow' : 'bg-white text-primary border border-primary/20'}`}
                    >
                      <input
                        className="sr-only"
                        id="Personal"
                        name="accountType"
                        type="radio"
                        value="personal"
                        checked={isAccountTypePersonal === true}
                        onChange={() => setIsAccountTypePersonal(true)}
                      />
                      Personal
                    </label>

                    <label
                      className={`cursor-pointer relative inline-flex items-center justify-center px-6 py-2 rounded-full text-sm font-medium transition
                        ${!isAccountTypePersonal ? 'bg-primary text-white shadow' : 'bg-white text-primary border border-primary/20'}`}
                    >
                      <input
                        className="sr-only"
                        id="Business"
                        name="accountType"
                        type="radio"
                        value="business"
                        checked={isAccountTypePersonal === false}
                        onChange={() => setIsAccountTypePersonal(false)}
                      />
                      Business
                    </label>
                  </div>

                  {/* hidden value for form submit */}
                  <input
                    type="hidden"
                    name="accountType"
                    value={isAccountTypePersonal ? 'personal' : 'business'}
                  />
                </div>

                {
                  !isAccountTypePersonal && (
                    <div>
                      <Input
                        label="Company Name"
                        // error={formErrors?.companyName}
                        id="companyName"
                        name="companyName"
                        type="text"
                        placeholder="Company name"
                      />

                      <Input
                        label="Company Phone"
                        // error={formErrors?.phoneNumber}
                        id="companyPhone"
                        name="companyPhone"
                        type="text"
                        autoComplete="phone"
                        placeholder="ex: 9876543210"
                      />
                    </div>
                  )
                }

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
                    I agree to <Link to='/terms' className='underline text-primary'>Terms & Conditions</Link>
                  </label>
                </div>

                <Button className="w-full bg-primary text-white !rounded-md py-3" type="submit">
                  Create Account
                </Button>

                <div className="flex items-center gap-3 py-3">
                  <div className="flex-1 border-t border-gray-200" />
                  <div className="text-sm text-gray-400">Or Sign Up with</div>
                  <div className="flex-1 border-t border-gray-200" />
                </div>

                {
                  isAccountTypePersonal && (
                    <div className="w-full">
                      <button
                        type="button"
                        className="w-full flex items-center justify-center gap-2 border border-primary text-primary rounded-md py-2"
                        aria-label="Sign up with Google"
                      >
                        <span className="font-medium">G</span>
                        Google
                      </button>
                    </div>
                  )
                }
                <p className="text-center text-sm text-gray-600 mt-4">
                  Already have an account? <Link to="/sign-in" className="text-primary hover:underline"> Login</Link>
                </p>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}