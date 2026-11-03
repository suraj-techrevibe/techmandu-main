import { CurrencyCode } from '~/generated/graphql';
import { useCurrency } from '~/contexts/currencyContext';
import { formatMoney } from '~/utils/currency';
import { ProductCardProps } from '../ProductCard';

/**
 * Renders a price. Amounts from the Vendure API are already in the visitor's
 * currency (the storefront sends `?currencyCode=`), so no conversion happens
 * here. Pass `currencyCode` for amounts in a fixed currency, e.g. a past
 * order's totals (`order.currencyCode`).
 */
export function DynamicPrice({
  priceWithTax,
  currencyCode,
}: {
  priceWithTax?: number | ProductCardProps['priceWithTax'];
  currencyCode?: CurrencyCode | string | null;
}) {
  const { currency: activeCurrency } = useCurrency();
  const currency = currencyCode || activeCurrency;

  if (priceWithTax == null || !currency) {
    return <></>;
  }

  if (typeof priceWithTax === 'number') {
    return <>{formatMoney(priceWithTax, currency)}</>;
  }

  if (typeof priceWithTax === 'object' && 'value' in priceWithTax) {
    return <>{formatMoney(priceWithTax.value, currency)}</>;
  }

  if (
    typeof priceWithTax === 'object' &&
    'min' in priceWithTax &&
    'max' in priceWithTax
  ) {
    if (priceWithTax.min === priceWithTax.max) {
      return <>{formatMoney(priceWithTax.min, currency)}</>;
    }
    return (
      <>
        {formatMoney(priceWithTax.min, currency)} -{' '}
        {formatMoney(priceWithTax.max, currency)}
      </>
    );
  }

  return <></>;
}
