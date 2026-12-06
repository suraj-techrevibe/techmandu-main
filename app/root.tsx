import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  MetaFunction,
  Outlet,
  Scripts,
  ScrollRestoration,
  ShouldRevalidateFunction,
  useLoaderData,
  useRouteError,
} from 'react-router';
import {
  LoaderFunctionArgs,
  data,
  LinksFunction,
} from 'react-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast, Toaster } from 'sonner';
import 'sonner/dist/styles.css';
import { APP_META_DESCRIPTION, APP_META_TITLE } from '~/constants';
import { activeChannel, getSocialLinks } from '~/providers/channel/channel';
import { getCollections } from '~/providers/collections/collections';
import { getActiveCustomer } from '~/providers/customer/customer';
import { useActiveOrder } from '~/utils/use-active-order';
import { CartDrawer } from './components/pagoda/cart-drawer';
import { PagodaFooter } from './components/pagoda/footer';
import { PagodaHeader } from './components/pagoda/header';
import { pagodaFontLinks } from './components/pagoda/fonts';
import { RouteProgress } from './components/pagoda/route-progress';
import NotFoundPage from './components/NotFoundPage';
import { OrderDetailFragment, SortOrder } from './generated/graphql';
import { getStaticPages } from './providers/pages/pages';
import { CurrencyProvider } from './contexts/currencyContext';
import { getStorefrontCurrencies, resolveCurrency } from './utils/currency.server';
import { serializeCurrencyCookie, StorefrontCurrency } from './utils/currency';
import { CurrencyCode } from './generated/graphql';
import stylesheet from './tailwind.css?url';
import { CompareFloatingButton } from '~/components/compare/CompareFloatingButton';
import { getActiveOrder } from './providers/orders/order';
import { transitionOrderToState } from './providers/checkout/checkout';
import { vendurePublicUrl } from './env.server';
import { getPromotedPrices, type PromotedPrices } from '~/providers/products/products';

// Cart actions whose errors (e.g. out of stock) are shown as a toast. Checkout
// and coupon actions display their errors inline, so they're not listed here.
const CART_TOAST_ERROR_ACTIONS = [
  'addItemToOrder',
  'addItemToOrderAndCheckout',
  'adjustItem',
  'removeItem',
];

export const meta: MetaFunction = () => {
  return [
    { title: APP_META_TITLE },
    { name: 'description', content: APP_META_DESCRIPTION },
  ];
};

/** Where a customer lands while a payment is still being confirmed. */
const PAYMENT_PATHS = ['/checkout/payment', '/checkout/confirmation', '/payment/callback', '/qr-payment'];

export const links: LinksFunction = () => [
  { rel: 'stylesheet', href: stylesheet },
  ...pagodaFontLinks(),
];

// The root data does not change once loaded.
export const shouldRevalidate: ShouldRevalidateFunction = ({
  nextUrl,
  currentUrl,
  formAction,
}) => {
  if (currentUrl.pathname === '/sign-in') {
    // just logged in
    return true;
  }
  if (currentUrl.pathname === '/account' && nextUrl.pathname === '/') {
    // just logged out
    return true;
  }
  if (formAction === '/checkout/payment') {
    // submitted payment for order
    return true;
  }
  if (
    currentUrl.pathname.includes('/products/') &&
    nextUrl.pathname === '/checkout'
  ) {
    return true;
  }
  if (formAction == '/api/logout') {
    return true;
  }
  if (formAction === '/api/set-currency') {
    // currency changed: prices, rates and active order must be reloaded
    return true;
  }
  if (formAction === '/api/lucky-draw') {
    // lucky-draw gift: the cart was changed on the server (or the gift placed)
    return true;
  }
  return false;
};

export type RootLoaderData = {
  activeCustomer: Awaited<ReturnType<typeof getActiveCustomer>>;
  activeChannel: Awaited<ReturnType<typeof activeChannel>>;
  topLevelCollections: Awaited<ReturnType<typeof getCollections>>;
  allCollections: Awaited<ReturnType<typeof getCollections>>;
  /** Currencies the store offers, with their rates. */
  currencies: StorefrontCurrency[];
  currency: CurrencyCode;
  staticPages: Awaited<ReturnType<typeof getStaticPages>>;
  socialLinks: Awaited<ReturnType<typeof getSocialLinks>>;
  locale: string;
  /** Public backend origin, for uploads the browser sends straight to Vendure. */
  backendUrl: string;
  /** Promotion prices by variant (unconditional percentage promotions). */
  promoted: PromotedPrices;
};

export async function loader({ request }: LoaderFunctionArgs) {
  // Enough to give every nav category and subcategory its image (mega menu).
  const collections = await getCollections(request, {
    take: 60,
    sort: {
      popularityScore: SortOrder.Desc,
    },
  });
  const navCollections = await getCollections(request, {
    filter: {
      showInNavBar: {
        eq: true,
      },
    },
  });

  // This section is to ensure that if user redeems techcoins and redirects to any other page from /checkout/payment, the order is set to AddingItems and User can still add / remove items.

  const url = new URL(request.url);
  // Data requests (revalidation, client navigation) come in as `/page.data`
  // (and `/_root.data` for the home page): normalise to the page path.
  const pathname = url.pathname.replace(/\.data$/, '').replace(/^\/_root$/, '/');
  const activeOrder = await getActiveOrder({ request });
  // Never reset on the pages a payment lands on: the Stripe webhook or the
  // Khalti callback may still be settling the order, and pulling it back to
  // AddingItems there strands a paid order in the cart.
  const paymentLanding = PAYMENT_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (
    activeOrder &&
    !paymentLanding &&
    activeOrder.state !== 'AddingItems'
  ) {
    await transitionOrderToState('AddingItems', {
      request,
    });
  }
  const staticPages = await getStaticPages();
  const currencies = await getStorefrontCurrencies();
  const socialLinks = await getSocialLinks({ request });
  const topLevelCollections = navCollections.filter(
    (collection) => collection.parent?.name === '__root_collection__',
  );
  const activeCustomer = await getActiveCustomer({ request });
  const locale = 'en';

  const { currency, detected } = await resolveCurrency(request);

  const loaderData: RootLoaderData = {
    currency,
    activeCustomer,
    activeChannel: await activeChannel({ request }),
    topLevelCollections: topLevelCollections,
    currencies,
    staticPages: staticPages,
    socialLinks: socialLinks,
    locale,
    allCollections: collections,
    backendUrl: vendurePublicUrl(),
    promoted: await getPromotedPrices({ request }),
  };

  const headers = new Headers(activeCustomer._headers);
  if (detected) {
    // Remember the detected currency so we only geo-locate once per visitor.
    headers.append('Set-Cookie', serializeCurrencyCookie(currency));
  }
  return data(loaderData, { headers });
}

export default function App() {
  const [open, setOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  const loaderData = useLoaderData<RootLoaderData>();
  const { topLevelCollections, allCollections, staticPages, socialLinks } =
    loaderData;
  const { locale } = useLoaderData<typeof loader>();
  const { i18n } = useTranslation();
  const {
    activeOrderFetcher,
    activeOrder,
    adjustOrderLine,
    removeItem,
    refresh,
  } = useActiveOrder();
  useEffect(() => {
    // The root loader runs on every navigation and revalidation: sign in/out,
    // and an order being placed (Khalti return, card confirmation, pickup).
    // Refresh the cart each time so a placed order's items don't linger.
    // Skipped only while a cart action is still in flight; its result toast
    // has already been shown by then (see below), so replacing data is safe.
    if (activeOrderFetcher.state === 'idle') {
      refresh();
    }
  }, [loaderData]);

  // Toast notification when product is added to cart, or when a cart action
  // fails (e.g. the product went out of stock)
  useEffect(() => {
    const data = activeOrderFetcher.data as any;
    const state = activeOrderFetcher.state;

    if (data && data.success) {
      const toastId = data.toastTriggered;

      if ((window as any)._lastToastId === toastId) return;
      (window as any)._lastToastId = toastId;

      const { addedProductInfo } = data;

      if (addedProductInfo) {
        toast.success(`${addedProductInfo.name} added to cart!`, {
          description: `Quantity: ${addedProductInfo.quantity}`,
          duration: 5000,
        });
      }
    } else if (
      data?.errorMessage &&
      CART_TOAST_ERROR_ACTIONS.includes(data.formAction)
    ) {
      const toastId = data.toastTriggered;

      if ((window as any)._lastToastId === toastId) return;
      (window as any)._lastToastId = toastId;

      toast.error(data.errorMessage, { duration: 5000 });
    }
  }, [activeOrderFetcher.state, activeOrderFetcher.data]);

  return (
    <html lang={locale} dir={i18n.dir()} id="app">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="icon" href="/favicon.ico" type="image/png"></link>
        <Meta />
        <Links />
      </head>
      <body className="bg-white font-text text-ink-900 antialiased">
        <Toaster position="top-left" richColors closeButton />
        <CurrencyProvider currency={loaderData.currency}>
        <RouteProgress />
        <PagodaHeader
            cartCount={activeOrder?.totalQuantity ?? 0}
            onCartClick={() => setOpen(!open)}
          />
        <main className="">
          <Outlet
            context={{
              activeOrderFetcher,
              activeOrder,
              adjustOrderLine,
              removeItem,
            }}
          />
        </main>
        <CartDrawer
            open={open}
            onClose={setOpen}
            activeOrder={activeOrder as OrderDetailFragment}
            adjustOrderLine={adjustOrderLine}
            removeItem={removeItem}
          />
        <ScrollRestoration />
        <Scripts />
        <PagodaFooter />
        <CompareFloatingButton />
        </CurrencyProvider>
      </body>
    </html>
  );
}

type DefaultSparseErrorPageProps = {
  tagline: string;
  headline: string;
  description: string;
};

/**
 * You should replace this in your actual storefront to provide a better user experience.
 * You probably want to still show your footer and navigation. You will also need fallbacks
 * for your data dependant components in case your shop instance / CMS isnt responding.
 * See: https://remix.run/docs/en/main/route/error-boundary
 */
function DefaultSparseErrorPage({
  tagline,
  headline,
  description,
}: DefaultSparseErrorPageProps) {
  return (
    <html lang="en" id="app">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="icon" href="/favicon.ico" type="image/png"></link>
        <Meta />
        <Links />
      </head>
      <body className="bg-white font-text text-ink-900 antialiased">
        <NotFoundPage code={tagline} title={headline} message={description} />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/**
 * As mentioned in the jsdoc for `DefaultSparseErrorPage` you should replace this to suit your needs.
 */
export function ErrorBoundary() {
  let tagline = 'Oops';
  let headline = 'Something went wrong';
  let description = "We couldn't load this page. Please try again in a moment.";

  const error = useRouteError();
  if (isRouteErrorResponse(error)) {
    tagline = String(error.status);
    if (error.status === 404) {
      headline = 'We couldn’t find that page';
      description = 'The link may be old, or the page may have moved. Try a search, or head back to the shop.';
    } else {
      headline = error.statusText || headline;
      description = typeof error.data === 'string' && error.data ? error.data : description;
    }
  }

  return (
    <DefaultSparseErrorPage
      tagline={tagline}
      headline={headline}
      description={description}
    />
  );
}

/**
 * In Remix v2 there will only be a `ErrorBoundary`
 * As mentioned in the jsdoc for `DefaultSparseErrorPage` you should replace this to suit your needs.
 * Relevant for the future: https://remix.run/docs/en/main/route/error-boundary-v2
 */
export function CatchBoundary() {
  return ErrorBoundary();
}
