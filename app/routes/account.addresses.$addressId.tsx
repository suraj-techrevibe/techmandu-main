import { ActionFunctionArgs, useActionData, useLoaderData } from 'react-router';
import { LoaderFunctionArgs, data, redirect } from 'react-router';
import { validationError } from '@rvf/react-router';
import { addressValidator as validator, AddressSheet } from '~/components/pagoda/account/address';
import { Address } from '~/generated/graphql';
import { updateCustomerAddress } from '~/providers/account/account';
import { getAvailableCountries } from '~/providers/checkout/checkout';
import { getActiveCustomerAddresses } from '~/providers/customer/customer';
import { getDeliveryAreas } from '~/providers/orders/order';

export async function loader({ request, params }: LoaderFunctionArgs) {
  const { activeCustomer } = await getActiveCustomerAddresses({ request });
  const address = activeCustomer?.addresses?.find(
    (address) => address.id === params.addressId,
  );

  if (!address) {
    return redirect('/account/addresses');
  }

  const { availableCountries } = await getAvailableCountries({ request });
  const deliveryAreas = await getDeliveryAreas();

  return data({ address, availableCountries, deliveryAreas });
}

export async function action({ request, params }: ActionFunctionArgs) {
  const body = await request.formData();

  const result = await validator.validate(body);
  if (result.error) {
    return validationError(result.error);
  }

  const { data } = result;
  await updateCustomerAddress(
    {
      id: params.addressId!,
      city: data.city,
      company: data.company,
      countryCode: data.countryCode,
      fullName: data.fullName,
      phoneNumber: data.phone,
      postalCode: data.postalCode,
      province: data.province,
      streetLine1: data.streetLine1,
      streetLine2: data.streetLine2,
      customFields: { vat: data.vat },
    },
    { request },
  );

  return { saved: true };
}

export default function EditAddress() {
  const { address, availableCountries, deliveryAreas } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <AddressSheet
      key={address.id}
      title="Edit address"
      address={address as Address}
      availableCountries={availableCountries}
      deliveryAreas={deliveryAreas}
      saved={!!actionData && 'saved' in actionData && actionData.saved}
    />
  );
}
