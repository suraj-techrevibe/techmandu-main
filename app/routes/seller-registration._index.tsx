import { BuildingOfficeIcon } from '@heroicons/react/24/outline';
import { Link, useActionData } from '@remix-run/react';
import { DataFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import { withZod } from '@remix-validated-form/with-zod';
import { UserPlusIcon } from 'lucide-react';
import { ValidatedForm, validationError } from 'remix-validated-form';
import { z } from 'zod';
import { ValidatedInput } from '~/components/Input';
import { SELLER_REGISTRATION_ENDPOINT } from '~/constants';

const validator = withZod(
  z.object({
    businessName: z.string().min(1, { message: 'Business name is required' }),
    businessRegistrationNo: z
      .string()
      .min(1, { message: 'Business registration number is required' }),
    ownerName: z.string().min(1, { message: 'Owner name is required' }),
    address: z.string().min(1, { message: 'Address is required' }),
    phone: z.string().min(1, { message: 'Phone number is required' }),
    email: z.string().email({ message: 'Invalid email address' }),
    panNo: z.string().min(1, { message: 'PAN number is required' }),
  }),
);

export async function action({ request }: DataFunctionArgs) {
  const formData = await request.formData();

  // get both uploaded files (inputs named 'panFile' and 'shopFile')
  const panFile = formData.get('panFile');
  const shopFile = formData.get('shopFile');

  if (!(panFile instanceof File) || panFile.size === 0) {
    // return a validation-like error so the UI can show it
    return {
      error: 'A photo or pdf of your PAN card is required.',
    };
  }
  if (!(shopFile instanceof File) || shopFile.size === 0) {
    // return a validation-like error so the UI can show it
    return {
      error:
        'A photo or pdf of your shop registration certificate is required.',
    };
  }

  try {
    // Use the same FormData received from the request (contains files)
    const outgoing = new FormData();

    for (const [key, value] of formData.entries()) {
      if (key === 'panFile' || key === 'shopFile') continue; // skip file inputs
      // append other scalar fields (string values). File values are handled below.
      if (typeof value === 'string') {
        outgoing.append(key, value);
      }
    }

    outgoing.append('file', panFile as File);
    outgoing.append('file', shopFile as File);

    const externalRes = await fetch(SELLER_REGISTRATION_ENDPOINT, {
      method: 'POST',
      body: outgoing,
    });

    let payload;
    try {
      payload = await externalRes.json();
    } catch {
      payload = null;
    }
    console.log(payload);

    if (!externalRes.ok) {
      // return error to UI
      return json(
        {
          error:
            'Registration failed on remote server. Please contact support.',
        },
        { status: externalRes.status },
      );
    }

    // success: redirect or return a success response
    return redirect('/seller-registration/success');
  } catch (err: any) {
    return json({ error: err?.message || 'Network error' }, { status: 500 });
  }
}

const SellerRegistrationForm = () => {
  const actionData = useActionData<typeof action>();

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-blue-100 mb-4">
            <BuildingOfficeIcon className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Become a Seller
          </h1>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow-lg rounded-lg p-8">
          <ValidatedForm
            id="sellerRegistrationForm"
            validator={validator}
            method="post"
            encType="multipart/form-data"
            className="space-y-6"
          >
            {/* Business Information Section */}
            <div className="border-b border-gray-200 pb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <BuildingOfficeIcon className="h-5 w-5 mr-2 text-gray-600" />
                Business Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <ValidatedInput
                    label="Business Name"
                    name="businessName"
                    required
                    autoComplete="organization"
                  />
                </div>

                <ValidatedInput
                  label="Business Registration Number"
                  name="businessRegistrationNo"
                  required
                  autoComplete="off"
                />

                <ValidatedInput
                  label="PAN Number"
                  name="panNo"
                  required
                  autoComplete="off"
                />
              </div>
            </div>

            {/* Contact Information Section */}
            <div className="border-b border-gray-200 pb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <UserPlusIcon className="h-5 w-5 mr-2 text-gray-600" />
                Contact Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ValidatedInput
                  label="Owner Name"
                  name="ownerName"
                  required
                  autoComplete="name"
                />

                <ValidatedInput
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                />

                <div className="md:col-span-2">
                  <ValidatedInput
                    label="Email Address"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="md:col-span-2">
                  <ValidatedInput
                    label="Business Address"
                    name="address"
                    required
                    autoComplete="street-address"
                  />
                </div>
              </div>
            </div>

            {/* PAN Card upload */}
            <div className="pt-4">
              <label
                htmlFor="panCardFile"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Upload PAN Card (image or PDF)
              </label>
              <input
                id="panCardFile"
                name="panFile"
                type="file"
                accept="image/*,application/pdf"
                className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary2 file:text-white"
              />
            </div>

            {/* Shop Registration File upload */}
            <div className="pt-4">
              <label
                htmlFor="shopCardFile"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Upload Shop Registration Certificate (image or PDF)
              </label>
              <input
                id="shopCardFile"
                name="shopFile"
                type="file"
                accept="image/*,application/pdf"
                className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary2 file:text-white"
              />
            </div>

            {/* Terms and Conditions */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">
                By registering as a seller, you agree to our{' '}
                <Link
                  to="/terms"
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link
                  to="/privacy"
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>

            {/* Error Message Display */}
            {actionData?.error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-5 w-5 text-red-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">
                      Registration Failed
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                      {actionData.error}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="mt-2">
              <button
                type="submit"
                className="w-full flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-primary2 hover:bg-orange-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
              >
                <UserPlusIcon className="h-5 w-5 mr-2" />
                Register as Seller
              </button>
            </div>
          </ValidatedForm>
        </div>
      </div>
    </div>
  );
};
export default SellerRegistrationForm;
