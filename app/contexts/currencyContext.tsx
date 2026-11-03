import { useFetcher } from '@remix-run/react';
import { createContext, useCallback, useContext } from 'react';
import { CurrencyCode } from '~/generated/graphql';
import { DEFAULT_CURRENCY, SupportedCurrency } from '~/utils/currency';

interface CurrencyContextType {
  /** The visitor's active currency, resolved on the server (cookie or location). */
  currency: CurrencyCode;
  /** True while a currency change is being applied. */
  isChanging: boolean;
  updateCurrency: (currency: CurrencyCode) => void;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: DEFAULT_CURRENCY,
  isChanging: false,
  updateCurrency: () => {},
});

export const CurrencyProvider = ({
  currency,
  children,
}: {
  currency: SupportedCurrency;
  children: React.ReactNode;
}) => {
  const fetcher = useFetcher();

  // Show the requested currency immediately while the server applies it.
  const pending = fetcher.formData?.get('currency') as CurrencyCode | undefined;

  const updateCurrency = useCallback(
    (newCurrency: CurrencyCode) => {
      if (newCurrency === currency) return;
      fetcher.submit(
        { currency: newCurrency },
        { method: 'post', action: '/api/set-currency' },
      );
    },
    [currency, fetcher],
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency: pending ?? currency,
        isChanging: fetcher.state !== 'idle',
        updateCurrency,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);
