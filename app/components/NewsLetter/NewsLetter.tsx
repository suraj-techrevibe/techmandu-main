import React, { useEffect, useRef } from 'react';
import { Form, useActionData, useNavigation } from '@remix-run/react';
import NewsLetterIcon from '~/assets/images/Envelopes.png';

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
    <div className="rounded-[12px] container bg-[#F1F3FB] my-[58px]">
      <div className="flex flex-col lg:flex-row lg:items-center gap-6 px-3">
        {/* Left Side */}
        <div className="w-full p-8">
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
            className="flex flex-col sm:flex-row lg:items-center gap-3"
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
              className="mt-2 sm:mt-0 inline-flex items-center justify-center px-6 py-3 rounded-md bg-primary text-white font-medium shadow-md hover:shadow-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Subscribing...' : 'Subscribe'}
            </button>
          </Form>

          <p className="text-sm text-black mt-3 max-w-xl text-center lg:text-start">
            Weekly newsletter only. No spam, unsubscribe at any time.
          </p>
        </div>

        {/* Right Side - Image */}
        <div className="w-[400px] h-auto hidden lg:block">
          <img
            src={NewsLetterIcon}
            alt="Newsletter Subscription"
            className="w-full h-full object-center"
          />
        </div>
      </div>
    </div>
  );
};

export default NewsLetter;
