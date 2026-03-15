import { useLoaderData } from '@remix-run/react';
import { json, LoaderFunctionArgs } from '@remix-run/server-runtime';
import UserNotLoggedIn from '~/components/tech-coins/UserNotLoggedIn';
import { getActiveCustomer } from '~/providers/customer/customer';

export async function loader({ request }: LoaderFunctionArgs) {
  const activeCustomerPromise = getActiveCustomer({ request });
  const [activeCustomer] = await Promise.all([activeCustomerPromise]);
  return json({ activeCustomer: activeCustomer.activeCustomer });
}

export default function TechCoinsPage() {
  const { activeCustomer } = useLoaderData<typeof loader>();

  return (
    <div className="container mx-auto px-5 py-6">
      {activeCustomer?.id ? 'dasdas' : <UserNotLoggedIn />}
    </div>
  );
}
