import { vendureApiUrl } from '~/env.server';
import { CurrencyCode } from '~/generated/graphql';
import {
  BASE_CURRENCY,
  currencyForCountry,
  DEFAULT_CURRENCY,
  isCurrencyCode,
  isOffered,
  readCurrencyCookie,
  StorefrontCurrency,
} from '~/utils/currency';

const GEO_LOOKUP_TIMEOUT_MS = 1500;
const GEO_CACHE_TTL_MS = 60 * 60 * 1000;
const GEO_CACHE_MAX = 5000;
/** Exchange rates change rarely; a minute's delay after an edit is fine. */
const CURRENCIES_TTL_MS = 60 * 1000;
const CURRENCIES_TIMEOUT_MS = 5000;

let currenciesCache: { expires: number; currencies: Promise<StorefrontCurrency[]> } | undefined;
/** The last list fetched, used while the backend can't be reached. */
let lastCurrencies: StorefrontCurrency[] = [{ currencyCode: BASE_CURRENCY, nprPerUnit: 1 }];

async function fetchStorefrontCurrencies(): Promise<StorefrontCurrency[]> {
  try {
    // Sent directly, not through the SDK: the SDK resolves the visitor's
    // currency for every request, which needs this list.
    const res = await fetch(vendureApiUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ storefrontCurrencies { currencyCode nprPerUnit } }' }),
      signal: AbortSignal.timeout(CURRENCIES_TIMEOUT_MS),
    });
    const body: any = await res.json();
    const list: unknown = body?.data?.storefrontCurrencies;
    if (!Array.isArray(list)) throw new Error(JSON.stringify(body?.errors ?? body));
    const currencies = list.filter(
      (c): c is StorefrontCurrency =>
        isCurrencyCode(c?.currencyCode) && typeof c?.nprPerUnit === 'number' && c.nprPerUnit > 0,
    );
    if (!isOffered(BASE_CURRENCY, currencies)) {
      currencies.unshift({ currencyCode: BASE_CURRENCY, nprPerUnit: 1 });
    }
    lastCurrencies = currencies;
    return currencies;
  } catch (e) {
    console.error('Could not load storefront currencies', e);
    // Retry on the next request rather than caching the failure.
    currenciesCache = undefined;
    return lastCurrencies;
  }
}

/**
 * The currencies the store offers, with their rates. Cached for a minute and
 * shared by concurrent loaders.
 */
export function getStorefrontCurrencies(): Promise<StorefrontCurrency[]> {
  const now = Date.now();
  if (!currenciesCache || currenciesCache.expires <= now) {
    currenciesCache = { expires: now + CURRENCIES_TTL_MS, currencies: fetchStorefrontCurrencies() };
  }
  return currenciesCache.currencies;
}

/**
 * In-memory cache of IP → country lookups. Remix runs the root and route
 * loaders in parallel, so on a visitor's first request several loaders resolve
 * the currency at once; caching the *promise* makes them share one lookup.
 */
const geoCache = new Map<string, { expires: number; country: Promise<string | null> }>();

function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return (
    request.headers.get('cf-connecting-ip') ??
    request.headers.get('x-real-ip') ??
    null
  );
}

function isPrivateIp(ip: string) {
  return (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    ip.startsWith('fc') ||
    ip.startsWith('fd') ||
    ip.startsWith('::ffff:127.')
  );
}

async function lookupCountry(ip: string): Promise<string | null> {
  try {
    const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/country/`, {
      signal: AbortSignal.timeout(GEO_LOOKUP_TIMEOUT_MS),
      headers: { 'User-Agent': 'techmandu-storefront' },
    });
    if (!res.ok) return null;
    const text = (await res.text()).trim();
    return /^[A-Z]{2}$/.test(text) ? text : null;
  } catch {
    return null;
  }
}

function cachedCountryForIp(ip: string): Promise<string | null> {
  const now = Date.now();
  const hit = geoCache.get(ip);
  if (hit && hit.expires > now) return hit.country;
  if (geoCache.size >= GEO_CACHE_MAX) {
    // Drop the oldest entry (Map preserves insertion order).
    const oldest = geoCache.keys().next().value;
    if (oldest !== undefined) geoCache.delete(oldest);
  }
  const country = lookupCountry(ip);
  geoCache.set(ip, { expires: now + GEO_CACHE_TTL_MS, country });
  return country;
}

/** Detects the visitor's currency from their location. */
export async function detectCurrency(
  request: Request,
  currencies: StorefrontCurrency[],
): Promise<CurrencyCode> {
  // Cloudflare / Vercel add the visitor's country for free when proxied.
  const headerCountry =
    request.headers.get('cf-ipcountry') ??
    request.headers.get('x-vercel-ip-country');
  if (headerCountry && headerCountry !== 'XX' && headerCountry !== 'T1') {
    return currencyForCountry(headerCountry, currencies);
  }
  const ip = getClientIp(request);
  if (!ip || isPrivateIp(ip)) return currencyForCountry(null, currencies);
  const country = await cachedCountryForIp(ip);
  return currencyForCountry(country, currencies);
}

export interface ResolvedCurrency {
  currency: CurrencyCode;
  /** True when the currency came from detection and should be persisted in a cookie. */
  detected: boolean;
}

/**
 * The visitor's currency: an explicit choice (cookie) wins while the store
 * still offers it, otherwise it is detected from their location.
 */
export async function resolveCurrency(request?: Request): Promise<ResolvedCurrency> {
  if (!request) return { currency: DEFAULT_CURRENCY, detected: false };
  const currencies = await getStorefrontCurrencies();
  const fromCookie = readCurrencyCookie(request.headers.get('Cookie'));
  if (isOffered(fromCookie, currencies)) return { currency: fromCookie, detected: false };
  return { currency: await detectCurrency(request, currencies), detected: true };
}
