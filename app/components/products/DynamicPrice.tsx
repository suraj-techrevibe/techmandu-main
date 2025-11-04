import { CurrencyCode } from '~/generated/graphql';
import { ProductCardProps } from './ProductCard';
import { useCurrency } from '~/contexts/currencyContext';
import { useRootLoader } from '~/utils/use-root-loader';

export function DynamicPrice({
    priceWithTax,
}: {
    priceWithTax?: number | ProductCardProps['priceWithTax'];
}) {
    const rootData = useRootLoader();
    const rate = rootData.rates?.currencyExchangeRate;
    const { currency: customCurrency } = useCurrency();

    // Use the custom currency from context
    const activeCurrency = customCurrency;

    // Convert price based on currency
    const convertPrice = (price: number): number => {
        if (!rate) return price;

        switch (activeCurrency) {
            case CurrencyCode.Aud:
                // Convert USD to AUD: price / rate
                return Math.round(price / Number(rate.aud));
            case CurrencyCode.Npr:
                // Convert USD to NPR: price / rate
                return Math.round(price / Number(rate.npr));
            case CurrencyCode.Usd:
            default:
                // USD is base currency, no conversion needed
                return price;
        }
    };

    if (priceWithTax == null || !activeCurrency) {
        return <></>;
    }

    // Handle different price types
    if (typeof priceWithTax === 'number') {
        const convertedPrice = convertPrice(priceWithTax);
        return <>{formatPrice(convertedPrice, activeCurrency)}</>;
    }

    if (priceWithTax && typeof priceWithTax === 'object' && 'value' in priceWithTax) {
        const convertedPrice = convertPrice(priceWithTax.value);
        return <>{formatPrice(convertedPrice, activeCurrency)}</>;
    }

    if (priceWithTax && typeof priceWithTax === 'object' && 'min' in priceWithTax && 'max' in priceWithTax) {
        const convertedMin = convertPrice(priceWithTax.min);
        const convertedMax = convertPrice(priceWithTax.max);

        if (convertedMin === convertedMax) {
            return <>{formatPrice(convertedMin, activeCurrency)}</>;
        }

        return (
            <>
                {formatPrice(convertedMin, activeCurrency)} -{' '}
                {formatPrice(convertedMax, activeCurrency)}
            </>
        );
    }

    return <></>;
}

export function formatPrice(value: number, currency: CurrencyCode) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
    }).format(value / 100);
}
