import { Outlet, useLoaderData, useOutletContext } from 'react-router';
import { LoaderFunctionArgs, data, redirect } from 'react-router';
import { AccountShell } from '~/components/pagoda/account/shell';
import { getActiveCustomerDetails } from '~/providers/customer/customer';
import { useRootLoader } from '~/utils/use-root-loader';

export async function loader({ request }: LoaderFunctionArgs) {
  const { activeCustomer } = await getActiveCustomerDetails({ request });
  if (!activeCustomer) {
    return redirect('/sign-in');
  }
  return data({ activeCustomer });
}

export default function AccountDashboard() {
  const { activeCustomer } = useLoaderData<typeof loader>();
  const { firstName, lastName, emailAddress, customFields } = activeCustomer!;
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || emailAddress;
  // The root loader's customer query carries the Tech Coins balance.
  const coins = useRootLoader()?.activeCustomer?.activeCustomer?.availableLoyaltyPoints;

  return (
    <AccountShell name={fullName} email={emailAddress} avatarUrl={customFields?.avatarUrl?.preview} coins={coins}>
      <Outlet context={useOutletContext()} />
    </AccountShell>
  );
}
