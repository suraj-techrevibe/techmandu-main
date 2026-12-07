import { ActionFunctionArgs, useActionData, useLoaderData } from 'react-router';
import { LoaderFunctionArgs, data } from 'react-router';
import { validationError } from '@rvf/react-router';
import { addressValidator as validator, AddressSheet } from '~/components/pagoda/account/address';
import { createCustomerAddress } from '~/providers/account/account';
import { getAvailableCountries } from '~/providers/checkout/checkout';
import { getDeliveryAreas } from '~/providers/orders/order';

export async function loader({ request, params }: LoaderFunctionArgs) {
  const { availableCountries } = await getAvailableCountries({ request });
  const deliveryAreas = await getDeliveryAreas();

  return data({ availableCountries, deliveryAreas });
}

export async function action({ request }: ActionFunctionArgs) {
  const body = await request.formData();

  const result = await validator.validate(body);
  if (result.error) {
    return validationError(result.error);
  }

  const { data } = result;
  await createCustomerAddress(
    {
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

export default function NewAddress() {
  const { availableCountries, deliveryAreas } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <AddressSheet
      title="New address"
      availableCountries={availableCountries}
      deliveryAreas={deliveryAreas}
      saved={!!actionData && 'saved' in actionData && actionData.saved}
    />
  );
}
