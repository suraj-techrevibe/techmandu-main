import { data, redirect, type ActionFunctionArgs, type MetaFunction } from 'react-router';
import { VendorRegistrationPage } from '~/components/pagoda/marketing/vendor-registration';
import { APP_META_TITLE } from '~/constants';
import { internalBackendUrl } from '~/env.server';
import {
  TEN_DIGIT_PHONE_ERROR,
  TEN_DIGIT_PHONE_REGEX,
} from '~/utils/registration-helper';

export const meta: MetaFunction = () => [
  { title: `Vendor registration - ${APP_META_TITLE}` },
  { name: 'description', content: 'Sell on TechMandu. Register your business in three short steps.' },
];

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();

  const phone = formData.get('phone');
  if (typeof phone !== 'string' || !TEN_DIGIT_PHONE_REGEX.test(phone.trim())) {
    return data({ error: TEN_DIGIT_PHONE_ERROR }, { status: 400 });
  }

  // Get all uploaded files from the 'documents' input
  const allFiles = formData.getAll('documents');

  // Filter to get only File objects
  const files = allFiles.filter(
    (file): file is File => file instanceof File && file.size > 0,
  );

  if (files.length < 2) {
    return {
      error:
        'Please upload at least 2 documents (PAN card and shop registration certificate).',
    };
  }

  try {
    const outgoing = new FormData();

    // Append other scalar fields (string values)
    for (const [key, value] of formData.entries()) {
      if (key === 'documents') continue; // skip file inputs
      if (typeof value === 'string') {
        outgoing.append(key, value);
      }
    }

    // Append all files
    files.forEach((file) => {
      outgoing.append('file', file);
    });

    const externalRes = await fetch(internalBackendUrl('/seller-registration/register'), {
      method: 'POST',
      body: outgoing,
    });

    let payload;
    try {
      payload = await externalRes.json();
    } catch {
      payload = null;
    }

    if (!externalRes.ok) {
      return data(
        {
          error:
            'Registration failed on remote server. Please contact support.',
        },
        { status: externalRes.status },
      );
    }

    return redirect('/vendor-registration/success');
  } catch (err: any) {
    return data({ error: err?.message || 'Network error' }, { status: 500 });
  }
}

export default function SellerRegistrationForm() {
  return <VendorRegistrationPage />;
}
