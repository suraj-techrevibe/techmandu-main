import { ActionFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import { syncActiveOrderCurrency } from '~/providers/currency/currency';
import { CURRENCY_COOKIE, isOffered, serializeCurrencyCookie } from '~/utils/currency';
import { getStorefrontCurrencies } from '~/utils/currency.server';

export async function loader() {
  return redirect('/');
}

export async function action({ request }: ActionFunctionArgs) {
  const body = await request.formData();
  const currency = body.get('currency');
  if (!isOffered(currency, await getStorefrontCurrencies())) {
    return json({ success: false, message: 'Unsupported currency' }, { status: 400 });
  }

  const setCookie = serializeCurrencyCookie(currency);

  // Re-price the active order in the new currency. The request still carries
  // the old cookie, so pass the new value explicitly.
  const cookieHeader = [
    ...(request.headers.get('Cookie') ?? '')
      .split(';')
      .map((c) => c.trim())
      .filter((c) => c && !c.startsWith(`${CURRENCY_COOKIE}=`)),
    `${CURRENCY_COOKIE}=${currency}`,
  ].join('; ');
  const headers = new Headers(request.headers);
  headers.set('Cookie', cookieHeader);
  await syncActiveOrderCurrency({
    request: new Request(request.url, { method: 'GET', headers }),
  });

  return json({ success: true, currency }, { headers: { 'Set-Cookie': setCookie } });
}
