import {
  HashtagIcon,
  MapPinIcon,
  ShoppingBagIcon,
  UserCircleIcon,
} from '@heroicons/react/24/solid';
import { Form, Outlet, useLoaderData, useMatches } from '@remix-run/react';
import { DataFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import { TabProps } from '~/components/tabs/Tab';
import { TabsContainer } from '~/components/tabs/TabsContainer';
import { getActiveCustomerDetails } from '~/providers/customer/customer';
import { useTranslation } from 'react-i18next';

export async function loader({ request }: DataFunctionArgs) {
  const { activeCustomer } = await getActiveCustomerDetails({ request });
  if (!activeCustomer) {
    return redirect('/sign-in');
  }
  return json({ activeCustomer });
}

export default function AccountDashboard() {
  const { activeCustomer } = useLoaderData<typeof loader>();
  const { firstName, lastName } = activeCustomer!;
  const { t } = useTranslation();

  const tabs: TabProps[] = [
    {
      Icon: UserCircleIcon,
      text: t('account.details'),
      to: './',
    },
    {
      Icon: ShoppingBagIcon,
      text: t('account.purchaseHistory'),
      to: './history',
    },
    {
      Icon: MapPinIcon,
      text: t('account.addresses'),
      to: './addresses',
    },
    {
      Icon: HashtagIcon,
      text: t('account.password'),
      to: './password',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {t('account.myAccount')}
          </h2>
          <p className="text-gray-600 mb-6">
            {t('account.welcomeBack')}, {firstName} {lastName}
          </p>
          <Form method="post" action="/api/logout">
            <button
              type="submit"
              className="inline-flex text-white items-center px-4 py-2 text-sm font-medium  bg-red-600 hover:bg-red-800 rounded-md transition-colors"
            >
              {t('account.signOut')}
            </button>
          </Form>
        </div>
        <div className="bg-white rounded-lg shadow-sm">
          <TabsContainer tabs={tabs}>
            <div className="p-6">
              <Outlet />
            </div>
          </TabsContainer>
        </div>
      </div>
    </div>
  );
}
