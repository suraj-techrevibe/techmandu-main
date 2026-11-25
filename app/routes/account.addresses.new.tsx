import { ActionFunctionArgs,
  useActionData,
  useLoaderData,
  useNavigate,
  useNavigation,
  useSubmit,
} from 'react-router';
import { LoaderFunctionArgs, data } from 'react-router';
import { type RefObject, useRef, useEffect } from 'react';
import { validationError } from '@rvf/react-router';
import { Button } from '~/components/Button';
import Modal from '~/components/modal/Modal';
import { HighlightedButton } from '~/components/HighlightedButton';
import useToggleState from '~/utils/use-toggle-state';
import CustomerAddressForm, {
  validator,
} from '~/components/account/CustomerAddressForm';
import { createCustomerAddress } from '~/providers/account/account';
import { getAvailableCountries } from '~/providers/checkout/checkout';
import { useTranslation } from 'react-i18next';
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
  const navigation = useNavigation();
  const actionData = useActionData<typeof action>();
  const navigate = useNavigate();
  const { state, close } = useToggleState(true);
  const { t } = useTranslation();

  const formRef = useRef<HTMLFormElement>(null);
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
        <Modal.Title>{t('address.new')}</Modal.Title>
        <Modal.Body>
          <CustomerAddressForm
            availableCountries={availableCountries}
            formRef={formRef as RefObject<HTMLFormElement>}
            submit={submitForm}
            deliveryAreas={deliveryAreas}
          ></CustomerAddressForm>
        </Modal.Body>
        <Modal.Footer>
          <div className="w-full">
            <HighlightedButton
              isSubmitting={navigation.state === 'submitting'}
              type="submit"
              onClick={submitForm}
            >
              Save Changes
            </HighlightedButton>
          </div>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
