import { ArrowRight, Coins, Heart, LayoutGrid, Menu, Truck, User } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { Link, useFetcher, useLocation } from 'react-router';
import { Accordion, buttonVariants, CartIndicator, CurrencyFlag, SegmentedControl, SelectMenu, Sheet, Spinner } from '~/components/ds';
import { useCurrency } from '~/contexts/currencyContext';
import type { CurrencyCode } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import type { RootLoaderData } from '~/root';
import { useRootLoader } from '~/utils/use-root-loader';
import { MegaMenu, type MegaCategory } from './mega-menu';
import { PagodaSearch } from './search';
import logoMark from '~/assets/images/logo-mark.png';

/** Second-level collections (Mobile Phones, Laptops…) with their children and photos, as the nav shows them. */
function navCollections(data: RootLoaderData): MegaCategory[] {
  const images = new Map(data.allCollections.map((c) => [c.slug, c.featuredAsset?.preview]));
  return data.topLevelCollections.flatMap((top) =>
    (top.children ?? [])
      .filter((c) => c.customFields?.showInNavBar !== false)
      .map((c) => ({
        name: c.name,
        slug: c.slug,
        image: images.get(c.slug) ?? undefined,
        children: (c.children ?? [])
          .filter((g) => g.customFields?.showInNavBar !== false)
          .map((g) => ({ name: g.name, slug: g.slug, image: images.get(g.slug) ?? undefined })),
      })),
  );
}

const currencyMeta: Record<string, { symbol: string; name: string }> = {
  NPR: { symbol: 'Rs', name: 'Nepalese rupee' },
  USD: { symbol: '$', name: 'US dollar' },
  AUD: { symbol: 'A$', name: 'Australian dollar' },
  EUR: { symbol: '€', name: 'Euro' },
  GBP: { symbol: '£', name: 'British pound' },
  INR: { symbol: '₹', name: 'Indian rupee' },
};

/** Currency picker: flag, code, symbol and name for each option. */
function CurrencyMenu({ className }: { className?: string }) {
  const { currency, updateCurrency, isChanging } = useCurrency();
  const { currencies } = useRootLoader();
  const meta = (code: string) => currencyMeta[code] ?? { symbol: code.slice(0, 2), name: code };
  return (
    <SelectMenu
      label="Currency"
      value={currency}
      onChange={(v) => updateCurrency(v as CurrencyCode)}
      className={className}
      trigger={
        <>
          {isChanging ? <Spinner className="h-4 w-4 text-brand-300" /> : <CurrencyFlag code={currency} className="h-4 w-4 ring-white/30" />}
          {currency}
        </>
      }
      options={currencies.map((c) => ({
        value: c.currencyCode,
        leading: <CurrencyFlag code={c.currencyCode} className="h-8 w-8" />,
        bareLeading: true,
        label: (
          <>
            {c.currencyCode} <span className="ml-1 font-normal text-ink-400">{meta(c.currencyCode).symbol}</span>
          </>
        ),
        description: meta(c.currencyCode).name,
      }))}
    />
  );
}

/**
 * The store header. The utility strip scrolls away; the main bar and category
 * row stay pinned and gain a shadow once the page moves under them.
 */
export function PagodaHeader({ cartCount, onCartClick }: { cartCount: number; onCartClick: () => void }) {
  const data = useRootLoader();
  const customer = data.activeCustomer?.activeCustomer;
  const collections = navCollections(data);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { currency, updateCurrency } = useCurrency();
  // Cart actions (add, change quantity, remove) share this fetcher.
  const cartBusy = useFetcher({ key: 'active-order' }).state === 'submitting';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setMenuOpen(false), [location.pathname]);

  const iconLink =
    'relative flex h-11 items-center gap-2 rounded-full px-3 text-small font-medium text-ink-700 transition-[background-color,color,transform] duration-fast hover:bg-ink-100 hover:text-ink-950 active:scale-95 focus-visible:outline-none focus-visible:shadow-focus';

  return (
    <>
      {/* Utility strip */}
      <div className="bg-brand-950 font-text text-white">
        <div className="container flex h-9 items-center justify-between gap-4 text-small">
          <p className="truncate text-brand-100">
            <span className="font-semibold text-white">Genuine products</span>
            <span className="mx-2 text-brand-400">·</span>Delivered across Nepal
            <span className="mx-2 hidden text-brand-400 sm:inline">·</span>
            <span className="hidden sm:inline">Pay with Khalti or card</span>
          </p>
          <nav aria-label="Utility" className="flex shrink-0 items-center gap-1">
            <Link to="/track-order" className="hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-brand-100 transition-colors hover:bg-white/10 hover:text-white md:inline-flex">
              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
              Track order
            </Link>
            <Link to="/vendor-registration" className="hidden rounded-full px-2.5 py-1 text-brand-100 transition-colors hover:bg-white/10 hover:text-white md:inline-flex">
              Sell on TechMandu
            </Link>
            <Link to="/contact" className="hidden rounded-full px-2.5 py-1 text-brand-100 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex">
              Help
            </Link>
            <CurrencyMenu className="text-white hover:bg-white/10" />
          </nav>
        </div>
      </div>

      {/* Pinned bar */}
      <header
        className={cn(
          'sticky top-0 z-50 border-b bg-white/90 font-text backdrop-blur-xl backdrop-saturate-150 transition-[box-shadow,border-color] duration-slow',
          scrolled ? 'border-transparent shadow-e2' : 'border-ink-100',
        )}
      >
        <div className="container flex h-[72px] items-center gap-3 lg:gap-6">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-ink-800 transition-colors hover:bg-ink-100 lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
          <Link to="/" aria-label="TechMandu home" className="flex shrink-0 items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:shadow-focus">
            <img src={logoMark} alt="" width={306} height={288} className="h-9 w-auto sm:h-10" />
            <span className="font-display text-[20px] font-bold tracking-[-0.03em] text-brand-700 sm:text-[22px]">
              Tech<span className="text-flame-600">Mandu</span>
            </span>
          </Link>

          <PagodaSearch className="hidden flex-1 md:block lg:max-w-2xl" />

          <nav aria-label="Account" className="ml-auto flex items-center gap-0.5">
            <Link to="/tech-coins" className={cn(iconLink, 'hidden xl:flex')}>
              <Coins className="h-5 w-5 text-flame-600" aria-hidden="true" />
              {customer ? (
                <span className="ds-tabular">{(customer.availableLoyaltyPoints ?? 0).toLocaleString('en-IN')}</span>
              ) : (
                'Tech Coins'
              )}
            </Link>
            <Link to={customer ? '/account/wishlist' : '/sign-in'} aria-label="Wishlist" className={cn(iconLink, 'hidden w-11 justify-center px-0 sm:flex')}>
              <Heart className="h-[22px] w-[22px]" />
            </Link>
            {customer ? (
              <Link to="/account" className={cn(iconLink, 'px-2 sm:px-3')}>
                {customer.customFields?.avatarUrl?.preview ? (
                  <img src={`${customer.customFields.avatarUrl.preview}?preset=tiny`} alt="" className="h-7 w-7 rounded-full object-cover ring-2 ring-white" />
                ) : (
                  <User className="h-[22px] w-[22px]" aria-hidden="true" />
                )}
                <span className="hidden whitespace-nowrap lg:block">Hi, {customer.firstName}</span>
              </Link>
            ) : (
              // An outlined button on every screen. Phones under 360px have no room
              // for the label next to the cart, so they get the icon alone.
              <Link
                to="/sign-in"
                aria-label="Sign in"
                className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'mr-1 gap-1 px-2 shadow-none min-[360px]:px-2.5 sm:gap-2 sm:px-3')}
              >
                <User className="h-[18px] w-[18px]" aria-hidden="true" />
                <span className="hidden min-[360px]:inline">Sign in</span>
              </Link>
            )}
            <CartIndicator count={cartCount} onClick={onCartClick} busy={cartBusy} />
          </nav>
        </div>

        {/* Mobile search */}
        <div className="container pb-3 md:hidden">
          <PagodaSearch />
        </div>

        <MegaMenu categories={collections} />
      </header>

      {/* Menu sheet (phones) */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen} side="left" title="Shop by category" description="Everything we sell, in one place.">
        <Link
          to="/categories"
          className="mb-4 flex h-12 items-center gap-3 rounded-control bg-brand-700 px-4 text-body font-semibold text-white transition-colors hover:bg-brand-800"
        >
          <LayoutGrid className="h-[18px] w-[18px]" aria-hidden="true" />
          All categories
          <ArrowRight className="ml-auto h-4 w-4" aria-hidden="true" />
        </Link>
        <Accordion
          items={collections.map((c) => ({
            value: c.slug,
            title: c.name,
            content: (
              <ul className="grid gap-0.5">
                {[...c.children, { name: `All ${c.name.toLowerCase()}`, slug: c.slug }].map((g, i, all) => (
                  <Fragment key={g.slug + i}>
                    <li>
                      <Link
                        to={`/collections/${g.slug}`}
                        className={cn('flex rounded-control px-2 py-2 hover:bg-ink-50', i === all.length - 1 ? 'font-semibold text-brand-700' : 'text-ink-700')}
                      >
                        {g.name}
                      </Link>
                    </li>
                  </Fragment>
                ))}
              </ul>
            ),
          }))}
        />
        <div className="mt-6 grid gap-1 text-body">
          {[
            ['/itsolutions', 'IT Solutions'],
            ['/tech-coins', 'Tech Coins'],
            ['/track-order', 'Track order'],
            ['/vendor-registration', 'Sell on TechMandu'],
            ['/contact', 'Help & contact'],
          ].map(([to, label]) => (
            <Link key={to} to={to} className="rounded-control px-2 py-2.5 font-medium text-ink-800 hover:bg-ink-50">
              {label}
            </Link>
          ))}
        </div>
        <div className="mt-6">
          <p className="mb-2 text-micro uppercase text-ink-500">Currency</p>
          <SegmentedControl
            label="Currency"
            value={currency}
            onChange={(v) => updateCurrency(v as CurrencyCode)}
            options={data.currencies.map((c) => ({
              value: c.currencyCode,
              label: (
                <span className="flex items-center gap-1.5">
                  <CurrencyFlag code={c.currencyCode} className="h-4 w-4" />
                  {c.currencyCode}
                </span>
              ),
            }))}
          />
        </div>
      </Sheet>
    </>
  );
}
