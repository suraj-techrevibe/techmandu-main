/**
 * Runtime configuration, read from the server's environment (Dokploy, or
 * `.env` locally). Server-only: pass what the browser needs through loaders.
 */

/** Internal Shop API URL the server calls, e.g. `http://backend:3000/shop-api`. */
export function vendureApiUrl(): string {
  return process.env.VENDURE_API_URL ?? 'http://localhost:3000/shop-api';
}

/** Public backend origin for URLs the browser calls, e.g. `https://admin.techmandu.com.np`. */
export function vendurePublicUrl(): string {
  const url =
    process.env.VENDURE_PUBLIC_URL ?? vendureApiUrl().replace(/\/shop-api\/?$/, '');
  return url.replace(/\/+$/, '');
}

/** A backend route the browser calls, e.g. `publicBackendUrl('/qr-payment/upload')`. */
export function publicBackendUrl(path: string): string {
  return vendurePublicUrl() + path;
}

/** A backend route the server calls over the internal network. */
export function internalBackendUrl(path: string): string {
  return vendureApiUrl().replace(/\/shop-api\/?$/, '') + path;
}

export function googleClientId(): string {
  return process.env.GOOGLE_CLIENT_ID ?? '';
}

export function stripePublishableKey(): string {
  return process.env.STRIPE_PUBLISHABLE_KEY ?? '';
}
