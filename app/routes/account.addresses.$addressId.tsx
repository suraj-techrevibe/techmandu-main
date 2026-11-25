import { ActionFunctionArgs,
  useActionData,
  useLoaderData,
  useNavigate,
  useSubmit,
  useNavigation,
} from 'react-router';
import { LoaderFunctionArgs, data, redirect } from 'react-router';
import { type RefObject, useRef, useEffect } from 'react';
import { validationError } from '@rvf/react-router';
import { Button } from '~/components/Button';
import Modal from '~/components/modal/Modal';
import { HighlightedButton } from '~/components/HighlightedButton';
import { Address } from '~/generated/graphql';
import useToggleState from '~/utils/use-toggle-state';
import CustomerAddressForm, {
  validator,
} from '~/components/account/CustomerAddressForm';
import { updateCustomerAddress } from '~/providers/account/account';
import { getAvailableCountries } from '~/providers/checkout/checkout';
import { getActiveCustomerAddresses } from '~/providers/customer/customer';
import { useTranslation } from 'react-i18next';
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
  const { address, availableCountries, deliveryAreas } =
    useLoaderData<typeof loader>();
  const actionData = useActionData();
  const navigation = useNavigation();
  const navigate = useNavigate();
  const { state, close } = useToggleState(true);
  const formRef = useRef<HTMLFormElement>(null);
  const { t } = useTranslation();

  const submit = useSubmit();

  useEffect(() => {
    if (actionData && 'saved' in actionData && actionData.saved) {
      close();
    }
  }, [actionData]);

  const submitForm = () => {
    submit(formRef.current);
  };

  const afterClose = () => {
    navigate(-1);
  };

  return (
    <div>
      <Modal isOpen={state} close={close} afterClose={afterClose}>
        <Modal.Title>{t('address.edit')}</Modal.Title>
        <Modal.Body>
          <CustomerAddressForm
            address={address as Address}
            availableCountries={availableCountries}
            formRef={formRef as RefObject<HTMLFormElement>}
            submit={submitForm}
            deliveryAreas={deliveryAreas}
          ></CustomerAddressForm>
        </Modal.Body>
        <Modal.Footer>
          <Button type="button" onClick={close}>
            {t('common.cancel')}
          </Button>
          <HighlightedButton
            isSubmitting={navigation.state === 'submitting'}
            type="submit"
            onClick={submitForm}
          >
            Save Changes
          </HighlightedButton>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
