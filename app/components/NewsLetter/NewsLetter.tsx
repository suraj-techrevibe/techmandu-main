import React, { useEffect, useRef } from 'react';
import { Form, useActionData, useNavigation } from '@remix-run/react';
import NewsLetterIcon from '~/assets/svgs/NewsLetter.svg';

type ActionData = {
  success: boolean;
  message?: string;
  error?: string;
};

const NewsLetter = () => {
  const actionData = useActionData<ActionData>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (actionData?.success && formRef.current) {
      formRef.current.reset();
    }
  }, [actionData?.success]);

  return (
    <div className="mx-6 sm:mx-10 lg:mx-16 my-8">
      <div className="rounded-3xl bg-[#EEF2FB] p-6 sm:p-8 lg:p-10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-6">
          {/* Left Side */}
          <div className="w-full lg:w-2/3">
            <h2 className="text-2xl sm:text-3xl font-semibold text-black mb-4">
              Join Our newsletter
            </h2>

            {actionData?.success && (
              <div className="mb-4 p-3 bg-green-100 border border-green-200 text-green-800 rounded-lg">
                {actionData.message}
              </div>
            )}
            {actionData?.error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-800 rounded-lg">
                {actionData.error}
              </div>
            )}

            <Form
              ref={formRef}
              method="post"
              className="flex flex-col sm:flex-row items-center gap-3"
            >
              <input
                type="email"
                name="email"
                placeholder="Your email address..."
                required
                disabled={isSubmitting}
                className="w-full sm:w-[420px] px-4 py-3 rounded-md bg-white border border-gray-200 shadow-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#cfd9ff] disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 sm:mt-0 inline-flex items-center justify-center px-6 py-2 rounded-md bg-primary text-white font-medium shadow-md hover:shadow-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Subscribing...' : 'Subscribe'}
              </button>
            </Form>

            <p className="text-sm text-black mt-3 max-w-xl">
              Weekly newsletter only. No spam, unsubscribe at any time.
            </p>
          </div>

          {/* Right Side - Image */}
          <div className="w-full lg:w-1/3 flex justify-end">
            <div className="relative">
              <div className="w-64 h-40 sm:w-72 sm:h-48 lg:w-80 lg:h-56 rounded-xl p-4 flex items-center justify-center">
                <img
                  src={NewsLetterIcon}
                  alt="Newsletter Subscription"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsLetter;