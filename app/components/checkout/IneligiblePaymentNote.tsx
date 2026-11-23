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
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 px-1 text-sm text-gray-500">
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
          className="rounded-lg border border-primary px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/5 disabled:opacity-50"
        >
          {isChanging ? 'Switching…' : `Pay in ${switchTo}`}
        </button>
      )}
    </div>
  );
}
