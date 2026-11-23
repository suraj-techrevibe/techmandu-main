import { CreditCardIcon } from '@heroicons/react/24/solid';
import { Form, useNavigation } from '@remix-run/react';
import { EligiblePaymentMethodsQuery } from '~/generated/graphql';
import { IneligiblePaymentNote } from './IneligiblePaymentNote';
import { PaymentMethodOption } from './PaymentMethodOption';

export function DummyPayments({
  paymentMethod,
}: {
  paymentMethod: EligiblePaymentMethodsQuery['eligiblePaymentMethods'][number];
}) {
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
          logo={<CreditCardIcon className="h-full w-full text-primary" />}
          title={paymentMethod.name}
          // Descriptions are rich text in the admin; show them as plain text.
          description={
            paymentMethod.description?.replace(/<[^>]*>/g, ' ').trim() ||
            undefined
          }
          disabled={!paymentMethod.isEligible}
          loading={isSubmitting}
        />
      </Form>
      <IneligiblePaymentNote paymentMethod={paymentMethod} />
    </div>
  );
}
