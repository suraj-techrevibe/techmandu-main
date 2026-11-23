import { Form, useNavigation } from '@remix-run/react';
import { EligiblePaymentMethodsQuery } from '~/generated/graphql';
import { IneligiblePaymentNote } from './IneligiblePaymentNote';
import KhaltiSvg from '~/assets/svgs/payment/khalti.svg';
import { PaymentMethodOption } from './PaymentMethodOption';

interface Props {
  paymentMethod: EligiblePaymentMethodsQuery['eligiblePaymentMethods'][number];
}

export function KhaltiPayments({ paymentMethod }: Props) {
  const navigation = useNavigation();
  const isSubmitting =
    navigation.state !== 'idle' &&
    navigation.formData?.get('paymentMethodCode') === paymentMethod.code;

  return (
    <div>
      <Form method="post">
        <input
          type="hidden"
          name="paymentMethodCode"
          value={paymentMethod.code}
        />
        <PaymentMethodOption
          logo={
            <img
              src={KhaltiSvg}
              alt="Khalti logo"
              className="h-full w-full object-contain"
            />
          }
          title={paymentMethod.name}
          description="Pay with your Khalti wallet. You'll be redirected to Khalti to complete the payment."
          disabled={!paymentMethod.isEligible}
          loading={isSubmitting}
        />
      </Form>
      <IneligiblePaymentNote paymentMethod={paymentMethod} />
    </div>
  );
}
