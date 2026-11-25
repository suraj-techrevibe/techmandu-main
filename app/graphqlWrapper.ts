import { DocumentNode, print } from 'graphql';
import { vendureApiUrl } from './env.server';
import { getSdk } from './generated/graphql';
import { getSessionStorage } from './sessions';
import { resolveCurrency } from './utils/currency.server';

export interface QueryOptions {
  request: Request;
}

export interface GraphqlResponse<Response> {
  errors: any[];
  data: Response;
}

export type WithHeaders<T> = T & { _headers: Headers };

const AUTH_TOKEN_SESSION_KEY = 'authToken';

/**
 * Vendure tokens issued while handling a request, e.g. the anonymous session
 * created by a guest's first addItemToOrder. Later queries in the same request
 * must use it, and so must the session cookie the route sends back; otherwise
 * the browser keeps its token-less cookie and the guest's cart is orphaned.
 */
const freshTokens = new WeakMap<Request, string>();

/** The request's session, including any Vendure token issued during it. */
export async function getRequestSession(request: Request) {
  const sessionStorage = await getSessionStorage();
  const session = await sessionStorage.getSession(request.headers.get('Cookie'));
  const token = freshTokens.get(request);
  if (token) session.set(AUTH_TOKEN_SESSION_KEY, token);
  return { session, sessionStorage };
}

async function sendQuery<Response, Variables = {}>(options: {
  query: string;
  variables?: Variables;
  headers?: Headers;
  request?: Request;
}): Promise<GraphqlResponse<Response> & { headers: Headers }> {
  const headers = new Headers(options.headers);
  const req = options.request;
  headers.append('Content-Type', 'application/json');
  const session = await getSessionStorage().then((sessionStorage) =>
    sessionStorage.getSession(options.request?.headers.get('Cookie')),
  );
  if (session) {
    // If we have a vendure auth token stored in the Remix session, then we
    // add it as a bearer token to the API request being sent to Vendure.
    const token =
      (req && freshTokens.get(req)) ?? session.get(AUTH_TOKEN_SESSION_KEY);
    if (token) {
      headers.append('Authorization', `Bearer ${token}`);
    }
  }

  // Vendure prices everything (catalog, active order, shipping, payment) in
  // the currency passed via `?currencyCode=`.
  const { currency } = await resolveCurrency(options.request);
  const url = new URL(vendureApiUrl());
  url.searchParams.set('currencyCode', currency);

  return fetch(url.toString(), {
    method: 'POST',
    body: JSON.stringify({ query: options.query, variables: options.variables }),
    headers,
  }).then(async (res) => ({
    ...(await res.json()),
    headers: res.headers,
  }));
}

const baseSdk = getSdk<QueryOptions, unknown>(requester);

type Sdk = typeof baseSdk;
type SdkWithHeaders = {
  [k in keyof Sdk]: (
    ...args: Parameters<Sdk[k]>
  ) => Promise<Awaited<ReturnType<Sdk[k]>> & { _headers: Headers }>;
};

export const sdk: SdkWithHeaders = baseSdk as any;

function requester<R, V>(
  doc: DocumentNode,
  vars?: V,
  options?: { headers?: Headers; request?: Request },
): Promise<R & { _headers: Headers }> {
  return sendQuery<R, V>({
    query: print(doc),
    variables: vars,
    ...options,
  }).then(async (response) => {
    const token = response.headers.get('vendure-auth-token');
    const headers: Record<string, string> = {};
    if (token) {
      if (options?.request) freshTokens.set(options.request, token);
      // If Vendure responded with an auth token, it means a new Vendure session
      // has started. In this case, we will store that auth token in the Remix session
      // so that we can attach it as an Authorization header in all subsequent requests.
      const sessionStorage = await getSessionStorage();
      const session = await sessionStorage.getSession(
        options?.request?.headers.get('Cookie'),
      );
      if (session) {
        session.set(AUTH_TOKEN_SESSION_KEY, token);
        headers['Set-Cookie'] = await sessionStorage.commitSession(session);
      }
    }
    if (response.errors) {
      console.log(
        response.errors[0].extensions?.exception?.stacktrace.join('\n') ??
          response.errors,
      );
      throw new Error(JSON.stringify(response.errors[0]));
    }
    return { ...response.data, _headers: new Headers(headers) };
  });
}

/**
 * Sends an arbitrary GraphQL document. Used for operations that aren't part of
 * the generated SDK (e.g. custom plugin mutations).
 */
export async function rawQuery<R = any, V = Record<string, unknown>>(
  query: string,
  variables: V | undefined,
  options: QueryOptions,
): Promise<GraphqlResponse<R>> {
  return sendQuery<R, V>({ query, variables, request: options.request });
}
