import { CurrencyCode } from '~/generated/graphql';

/** Currencies the storefront supports. Prices are entered in NPR; USD/AUD are derived. */
export const SUPPORTED_CURRENCIES = [
  CurrencyCode.Npr,
  CurrencyCode.Aud,
  CurrencyCode.Usd,
] as const;

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const DEFAULT_CURRENCY: SupportedCurrency = CurrencyCode.Usd;
export const CURRENCY_COOKIE = 'currency';
/** One year. */
export const CURRENCY_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isSupportedCurrency(value: unknown): value is SupportedCurrency {
  return (
    typeof value === 'string' &&
    (SUPPORTED_CURRENCIES as readonly string[]).includes(value)
  );
}

/** Nepal → NPR, Australia → AUD, everywhere else → USD. */
export function currencyForCountry(
  countryCode: string | null | undefined,
): SupportedCurrency {
  switch (countryCode?.trim().toUpperCase()) {
    case 'NP':
      return CurrencyCode.Npr;
    case 'AU':
      return CurrencyCode.Aud;
    default:
      return CurrencyCode.Usd;
  }
}

/** Reads the currency cookie from a raw `Cookie` header. */
export function readCurrencyCookie(
  cookieHeader: string | null | undefined,
): SupportedCurrency | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === CURRENCY_COOKIE) {
      const value = decodeURIComponent(rest.join('='));
      return isSupportedCurrency(value) ? value : undefined;
    }
  }
  return undefined;
}

export function serializeCurrencyCookie(currency: SupportedCurrency): string {
  return `${CURRENCY_COOKIE}=${currency}; Path=/; Max-Age=${CURRENCY_COOKIE_MAX_AGE}; SameSite=Lax`;
}

/**
 * Formats an amount in minor units (cents/paisa) for display.
 * en-US gives unambiguous symbols: "$" (USD), "A$" (AUD); NPR uses "Rs".
 */
export function formatMoney(minor: number, currencyCode: CurrencyCode | string) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      currencyDisplay: currencyCode === CurrencyCode.Npr ? 'narrowSymbol' : 'symbol',
    }).format(minor / 100);
  } catch {
    return `${currencyCode} ${(minor / 100).toFixed(2)}`;
  }
}

type Rates = { usd?: string | number | null; aud?: string | number | null } | null | undefined;

/**
 * NPR per one unit of `currency`, from the `currencyExchangeRate` query.
 * Returns undefined when the rate is unknown/invalid so callers can fall back.
 */
export function nprPerUnit(currency: CurrencyCode | string, rates: Rates): number | undefined {
  if (currency === CurrencyCode.Npr) return 1;
  const raw =
    currency === CurrencyCode.Usd ? rates?.usd : currency === CurrencyCode.Aud ? rates?.aud : undefined;
  const rate = Number(raw);
  return Number.isFinite(rate) && rate > 0 ? rate : undefined;
}
