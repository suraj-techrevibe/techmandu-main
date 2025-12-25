import { Link, Outlet, useLoaderData, useOutletContext } from '@remix-run/react';
import { DataFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AccountSidebar } from '~/components/account/AccountSidebar';
import { getActiveCustomerDetails } from '~/providers/customer/customer';

export async function loader({ request }: DataFunctionArgs) {
  const { activeCustomer } = await getActiveCustomerDetails({ request });
  if (!activeCustomer) {
    return redirect('/sign-in');
  }
  return json({ activeCustomer });
}

export default function AccountDashboard() {
  const { activeCustomer } = useLoaderData<typeof loader>();
  const { firstName, lastName, emailAddress } = activeCustomer!;
  const fullName = `${firstName} ${lastName}`;
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-gray-700">
            Home
          </Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/account" className="hover:text-gray-700">
            Profile
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 font-medium">Profile Settings</span>
        </nav>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <AccountSidebar userName={fullName} userEmail={emailAddress} />
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9">
            <Outlet context={useOutletContext()} />
          </div>
        </div>
      </div>
    </div>
  );
}
