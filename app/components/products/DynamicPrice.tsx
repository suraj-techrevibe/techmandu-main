import { CurrencyCode } from '~/generated/graphql';
import { ProductCardProps } from './ProductCard';
import { useCurrency } from '~/contexts/currencyContext';
import { useRootLoader } from '~/utils/use-root-loader';

export function DynamicPrice({
    priceWithTax,
    currencyCode,
}: {
    priceWithTax?: number | ProductCardProps['priceWithTax'];
    currencyCode?: ProductCardProps['currencyCode'];
}) {
    const rootData = useRootLoader();
    const rate = rootData.rates.currencyExchangeRate;
    const { currency: customCurrency } = useCurrency();
    currencyCode = customCurrency;
    switch (currencyCode) {
        case CurrencyCode.Aud:
            priceWithTax = priceWithTax * Number(rate?.aud);
        case CurrencyCode.Npr:
            priceWithTax = priceWithTax * Number(rate?.npr);
        default:
            priceWithTax = priceWithTax * Number(rate?.usd)
    }


    if (priceWithTax == null || !currencyCode) {
        return <></>;
    }
    if (typeof priceWithTax === 'number') {
        return <>{formatPrice(priceWithTax, currencyCode)}</>;
    }
    if ('value' in priceWithTax) {
        return <>{formatPrice(priceWithTax.value, currencyCode)}</>;
    }
    if (priceWithTax.min === priceWithTax.max) {
        return <>{formatPrice(priceWithTax.min, currencyCode)}</>;
    }
    return (
        <>
            {formatPrice(priceWithTax.min, currencyCode)} -{' '}
            {formatPrice(priceWithTax.max, currencyCode)}
        </>
    );
}

export function formatPrice(value: number, currency: CurrencyCode) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
    }).format(value / 100);
}
