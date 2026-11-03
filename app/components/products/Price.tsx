import { formatMoney } from '~/utils/currency';
import { CurrencyCode } from '~/generated/graphql';
import { ProductCardProps } from '../ProductCard';

/** Renders a price in an explicit currency. Prefer `DynamicPrice` for API amounts. */
export function Price({
  priceWithTax,
  currencyCode,
}: {
  priceWithTax?: number | ProductCardProps['priceWithTax'];
  currencyCode?: CurrencyCode | string | null;
}) {
  if (priceWithTax == null || !currencyCode) {
    return <></>;
  }
  if (typeof priceWithTax === 'number') {
    return <>{formatMoney(priceWithTax, currencyCode)}</>;
  }
  if ('value' in priceWithTax) {
    return <>{formatMoney(priceWithTax.value, currencyCode)}</>;
  }
  if (priceWithTax.min === priceWithTax.max) {
    return <>{formatMoney(priceWithTax.min, currencyCode)}</>;
  }
  return (
    <>
      {formatMoney(priceWithTax.min, currencyCode)} -{' '}
      {formatMoney(priceWithTax.max, currencyCode)}
    </>
  );
}
