import { MapPin, Plus } from 'lucide-react';
import { Link, Outlet, useLoaderData } from 'react-router';
import { LoaderFunctionArgs } from 'react-router';
import { ActionFunctionArgs, data } from 'react-router';
import { Button, EmptyState } from '~/components/ds';
import { AddressCard } from '~/components/pagoda/account/address';
import { AccountHeading } from '~/components/pagoda/account/shell';
import { ErrorCode, ErrorResult } from '~/generated/graphql';
import { getFixedT } from '~/i18next.server';
import {
  deleteCustomerAddress,
  updateCustomerAddress,
} from '~/providers/account/account';
import { getActiveCustomerAddresses } from '~/providers/customer/customer';
import { withAreaNames } from '~/utils/area-names.server';

export async function loader({ request }: LoaderFunctionArgs) {
  const res = await getActiveCustomerAddresses({ request });
  const activeCustomerAddresses = res.activeCustomer && {
    ...res.activeCustomer,
    addresses: await withAreaNames(res.activeCustomer.addresses ?? []),
  };
  return data({ activeCustomerAddresses });
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const id = formData.get('id') as string | null;
  const _action = formData.get('_action');
  const t = await getFixedT(request);

  // Verify that id is set
  if (!id || id.length === 0) {
    return data<ErrorResult>(
      {
        errorCode: ErrorCode.IdentifierChangeTokenInvalidError, // TODO: I dont think this error is 100% appropriate - decide later
        message: t('address.idError'),
      },
      {
        status: 400, // Bad request
      },
    );
  }

  // Awaited so the list revalidates after the change has landed.
  if (_action === 'setDefaultShipping') {
    await updateCustomerAddress({ id, defaultShippingAddress: true }, { request });
    return null;
  }

  if (_action === 'setDefaultBilling') {
    await updateCustomerAddress({ id, defaultBillingAddress: true }, { request });
    return null;
  }

  if (_action === 'deleteAddress') {
    const { success } = await deleteCustomerAddress(id, { request });
    return data(
      success ? null : { errorCode: ErrorCode.UnknownError, message: t('common.defaultError') },
      { status: success ? 200 : 400 },
    );
  }

  return data<ErrorResult>(
    {
      message: t('common.unknowError'),
      errorCode: ErrorCode.UnknownError,
    },
    {
      status: 400,
    },
  );
}

export default function AccountAddresses() {
  const { activeCustomerAddresses } = useLoaderData<typeof loader>();
  const addresses = [...(activeCustomerAddresses?.addresses ?? [])].sort(
    (a, b) =>
      Number(b.defaultShippingAddress) - Number(a.defaultShippingAddress) ||
      Number(b.defaultBillingAddress) - Number(a.defaultBillingAddress),
  );

  const addButton = (
    <Button asChild>
      <Link to="/account/addresses/new" preventScrollReset>
        <Plus className="h-4 w-4" />
        Add address
      </Link>
    </Button>
  );

  return (
    <div>
      <AccountHeading
        title="Addresses"
        lede="Saved addresses make checkout a tap."
        actions={addresses.length > 0 ? addButton : undefined}
      />

      {addresses.length === 0 ? (
        <div className="rounded-card bg-white shadow-e1 ring-1 ring-ink-100">
          <EmptyState icon={<MapPin />} title="No saved addresses" action={addButton}>
            Add one now and it will be ready at checkout.
          </EmptyState>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((address, i) => (
            <li key={address.id} className="flex">
              <AddressCard address={address} className="w-full" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }} />
            </li>
          ))}
          <li className="flex">
            <Link
              to="/account/addresses/new"
              preventScrollReset
              className="flex min-h-[180px] w-full flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed border-ink-200 p-5 text-body font-semibold text-ink-600 transition-colors hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-700"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-100 text-ink-600">
                <Plus className="h-5 w-5" />
              </span>
              Add another address
            </Link>
          </li>
        </ul>
      )}

      <Outlet />
    </div>
  );
}
