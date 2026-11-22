import { useOutletContext } from '@remix-run/react';
import { CurrencyCode, EligiblePaymentMethodsQuery } from '~/generated/graphql';
import { useCurrency } from '~/contexts/currencyContext';
import { OutletContext } from '~/types';

interface Props {
  paymentMethod: EligiblePaymentMethodsQuery['eligiblePaymentMethods'][number];
}

/**
 * Why an ineligible payment method can't be used. When it's only the order's
 * currency (Khalti on a USD order), offers to switch the store and the cart to
 * a currency the method takes, rather than leave the customer stuck.
 */
export function IneligiblePaymentNote({ paymentMethod }: Props) {
  const { activeOrder } = useOutletContext<OutletContext>();
  const { updateCurrency, isChanging } = useCurrency();
  if (paymentMethod.isEligible) {
    return null;
  }
  const orderCurrency = activeOrder?.currencyCode;
  const switchTo =
    orderCurrency && !paymentMethod.availableCurrencies.includes(orderCurrency)
      ? paymentMethod.availableCurrencies[0]
      : undefined;

  return (
    <div className="mt-2 flex flex-col items-center gap-2 text-sm text-gray-600">
      <p>
        {switchTo
          ? `Available when paying in ${switchTo}.`
          : paymentMethod.eligibilityMessage ?? 'Not available for this order'}
      </p>
      {switchTo && (
        <button
          type="button"
          disabled={isChanging}
          onClick={() => updateCurrency(switchTo as CurrencyCode)}
          className="px-4 py-2 border border-primary text-primary font-medium disabled:opacity-50"
        >
          {isChanging ? 'Switching…' : `Pay in ${switchTo}`}
        </button>
      )}
    </div>
  );
}
