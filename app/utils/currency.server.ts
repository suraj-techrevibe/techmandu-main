import {
  currencyForCountry,
  DEFAULT_CURRENCY,
  readCurrencyCookie,
  SupportedCurrency,
} from '~/utils/currency';

const GEO_LOOKUP_TIMEOUT_MS = 1500;
const GEO_CACHE_TTL_MS = 60 * 60 * 1000;
const GEO_CACHE_MAX = 5000;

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
export async function detectCurrency(request: Request): Promise<SupportedCurrency> {
  // Cloudflare / Vercel add the visitor's country for free when proxied.
  const headerCountry =
    request.headers.get('cf-ipcountry') ??
    request.headers.get('x-vercel-ip-country');
  if (headerCountry && headerCountry !== 'XX' && headerCountry !== 'T1') {
    return currencyForCountry(headerCountry);
  }
  const ip = getClientIp(request);
  if (!ip || isPrivateIp(ip)) return DEFAULT_CURRENCY;
  const country = await cachedCountryForIp(ip);
  return currencyForCountry(country);
}

export interface ResolvedCurrency {
  currency: SupportedCurrency;
  /** True when the currency came from detection and should be persisted in a cookie. */
  detected: boolean;
}

/**
 * The visitor's currency: an explicit choice (cookie) wins, otherwise it is
 * detected from their location.
 */
export async function resolveCurrency(request?: Request): Promise<ResolvedCurrency> {
  if (!request) return { currency: DEFAULT_CURRENCY, detected: false };
  const fromCookie = readCurrencyCookie(request.headers.get('Cookie'));
  if (fromCookie) return { currency: fromCookie, detected: false };
  return { currency: await detectCurrency(request), detected: true };
}
