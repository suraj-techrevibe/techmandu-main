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
    <div className="bg-primary m-10 rounded-md py-6 sm:py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8">
          {/* Left Side - Content */}
          <div className="w-full lg:w-1/2 text-center lg:text-left">
            <h2 className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold text-white mb-3 sm:mb-4">
              Subscribe To Our Newsletter
            </h2>
            <p className="text-blue-100 text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 max-w-md mx-auto lg:mx-0">
              Stay updated with our latest products, offers, and tech insights delivered straight to your inbox.
            </p>

            {/* Success/Error Messages */}
            {actionData?.success && (
              <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                {actionData.message}
              </div>
            )}
            {actionData?.error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                {actionData.error}
              </div>
            )}

            {/* Email Subscription Form */}
            <Form ref={formRef} method="post" className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto lg:mx-0">
              <input
                type="email"
                name="email"
                placeholder="Enter your email address"
                required
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 rounded-lg border-0 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-primary2 hover:bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Subscribing...' : 'Subscribe'}
              </button>
            </Form>
          </div>

          {/* Right Side - Newsletter Image */}
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <img
              src={NewsLetterIcon}
              alt="Newsletter Subscription"
              className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl h-auto object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsLetter;