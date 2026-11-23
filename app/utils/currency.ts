import { CurrencyCode } from '~/generated/graphql';

/**
 * A currency the storefront can show prices in: NPR, plus each of the
 * channel's available currencies that has an exchange rate (backend query
 * `storefrontCurrencies`).
 */
export interface StorefrontCurrency {
  currencyCode: CurrencyCode;
  /** NPR per 1 unit of this currency (1 for NPR). */
  nprPerUnit: number;
}

/** Prices are entered in NPR, so it is always offered. */
export const BASE_CURRENCY = CurrencyCode.Npr;
/** Used for visitors outside Nepal and Australia, when the store offers it. */
export const DEFAULT_CURRENCY = CurrencyCode.Usd;
export const CURRENCY_COOKIE = 'currency';
/** One year. */
export const CURRENCY_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const CURRENCY_CODES = new Set<string>(Object.values(CurrencyCode));

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return typeof value === 'string' && CURRENCY_CODES.has(value);
}

export function isOffered(
  currency: unknown,
  currencies: StorefrontCurrency[],
): currency is CurrencyCode {
  return currencies.some((c) => c.currencyCode === currency);
}

/**
 * Nepal → NPR, Australia → AUD, everywhere else → USD, each only if the store
 * offers it; otherwise USD, and failing that NPR.
 */
export function currencyForCountry(
  countryCode: string | null | undefined,
  currencies: StorefrontCurrency[],
): CurrencyCode {
  const country = countryCode?.trim().toUpperCase();
  const preferred =
    country === 'NP' ? CurrencyCode.Npr : country === 'AU' ? CurrencyCode.Aud : DEFAULT_CURRENCY;
  if (isOffered(preferred, currencies)) return preferred;
  if (isOffered(DEFAULT_CURRENCY, currencies)) return DEFAULT_CURRENCY;
  return BASE_CURRENCY;
}

/** Reads the currency cookie from a raw `Cookie` header. */
export function readCurrencyCookie(
  cookieHeader: string | null | undefined,
): CurrencyCode | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === CURRENCY_COOKIE) {
      const value = decodeURIComponent(rest.join('='));
      return isCurrencyCode(value) ? value : undefined;
    }
  }
  return undefined;
}

export function serializeCurrencyCookie(currency: CurrencyCode): string {
  return `${CURRENCY_COOKIE}=${currency}; Path=/; Max-Age=${CURRENCY_COOKIE_MAX_AGE}; SameSite=Lax`;
}

/**
 * Formats an amount in minor units (cents/paisa) for display.
 * en-US gives unambiguous symbols, e.g. "$" (USD), "A$" (AUD); NPR uses "Rs".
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

/**
 * NPR per one unit of `currency`. Returns undefined when the store doesn't
 * offer it, so callers can fall back.
 */
export function nprPerUnit(
  currency: CurrencyCode | string,
  currencies: StorefrontCurrency[],
): number | undefined {
  if (currency === BASE_CURRENCY) return 1;
  return currencies.find((c) => c.currencyCode === currency)?.nprPerUnit;
}
