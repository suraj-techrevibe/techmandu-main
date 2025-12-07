import { CurrencyCode } from '~/generated/graphql';
import { Price } from './Price';
import { DynamicPrice } from './DynamicPrice';

interface Props {
  currencyCode?: String;
  priceWithTax?: number;
  discountPrice?: number;
  discountPercentage?: number;
}

export default function PriceWithDiscount({
  currencyCode,
  priceWithTax,
  discountPrice,
  discountPercentage,
}: Props) {
  if (!priceWithTax || !currencyCode) {
    return null;
  }

  const typedCurrencyCode =
    currencyCode === CurrencyCode.Aud
      ? CurrencyCode.Aud
      : currencyCode === CurrencyCode.Usd
        ? CurrencyCode.Usd
        : CurrencyCode.Npr;

  const resultPrice = (() => {
    if (discountPrice) {
      return priceWithTax - discountPrice;
    }
    if (discountPercentage) {
      return priceWithTax - (discountPercentage / 100) * priceWithTax;
    }
    return priceWithTax;
  })();

  const isDiscountApplied = resultPrice < priceWithTax;

  if (isDiscountApplied) {
    return (
      <div className="flex items-end gap-2 font-semibold text-3xl">
        <DynamicPrice priceWithTax={resultPrice} />
        <span className="text-base font-normal text-gray-600 line-through">
          <DynamicPrice priceWithTax={priceWithTax} />
        </span>
      </div>
    );
  }

  return <Price currencyCode={typedCurrencyCode} priceWithTax={resultPrice} />;
}
