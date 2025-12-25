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
      <div className="flex items-center gap-2 font-medium text-[24px] leading-6">
        <DynamicPrice priceWithTax={resultPrice} />
        <span className="text-[#81818180] font-medium text-[18px] leading-6 line-through">
          <DynamicPrice priceWithTax={priceWithTax} />
        </span>
      </div>
    );
  }

  return <Price currencyCode={typedCurrencyCode} priceWithTax={resultPrice} />;
}
