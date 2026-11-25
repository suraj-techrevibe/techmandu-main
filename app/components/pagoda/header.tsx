import { ChevronDown, Coins, Heart, LayoutGrid, Menu, Truck, User } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Accordion, CartIndicator, SegmentedControl, SelectMenu, Sheet } from '~/components/ds';
import { useCurrency } from '~/contexts/currencyContext';
import type { CurrencyCode } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import type { RootLoaderData } from '~/root';
import { useRootLoader } from '~/utils/use-root-loader';
import { PagodaSearch } from './search';
import logo from '~/assets/images/navLogo.png';

type NavCollection = { name: string; slug: string; children: { name: string; slug: string }[] };

/** Second-level collections (Mobile Phones, Laptops…) with their children, as the nav shows them. */
function navCollections(data: RootLoaderData): NavCollection[] {
  return data.topLevelCollections.flatMap((top) =>
    (top.children ?? [])
      .filter((c) => c.customFields?.showInNavBar !== false)
      .map((c) => ({
        name: c.name,
        slug: c.slug,
        children: (c.children ?? []).filter((g) => g.customFields?.showInNavBar !== false).map((g) => ({ name: g.name, slug: g.slug })),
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

/** Currency picker: symbol, name and today's rate against NPR for each option. */
function CurrencyMenu({ className }: { className?: string }) {
  const { currency, updateCurrency } = useCurrency();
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
          <span className="text-brand-300">{meta(currency).symbol}</span>
          {currency}
        </>
      }
      options={currencies.map((c) => ({
        value: c.currencyCode,
        leading: meta(c.currencyCode).symbol,
        label: (
          <>
            {c.currencyCode} <span className="font-normal text-ink-500">· {meta(c.currencyCode).name}</span>
          </>
        ),
        description:
          c.currencyCode === 'NPR' ? 'Store currency' : `1 ${c.currencyCode} ≈ Rs. ${c.nprPerUnit.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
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
            <span className="hidden sm:inline">Pay with Khalti, card or QR</span>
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
            <img src={logo} alt="" width={44} height={44} className="h-11 w-11 object-contain" />
            <span className="hidden font-display text-[22px] font-bold tracking-[-0.03em] text-brand-700 sm:block">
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
            <Link to={customer ? '/account' : '/sign-in'} className={cn(iconLink, 'px-2 sm:px-3')}>
              {customer?.customFields?.avatarUrl?.preview ? (
                <img src={`${customer.customFields.avatarUrl.preview}?preset=tiny`} alt="" className="h-7 w-7 rounded-full object-cover ring-2 ring-white" />
              ) : (
                <User className="h-[22px] w-[22px]" aria-hidden="true" />
              )}
              <span className="hidden lg:block">{customer ? `Hi, ${customer.firstName}` : 'Sign in'}</span>
            </Link>
            <CartIndicator count={cartCount} onClick={onCartClick} />
          </nav>
        </div>

        {/* Mobile search */}
        <div className="container pb-3 md:hidden">
          <PagodaSearch />
        </div>

        {/* Category row */}
        <nav aria-label="Categories" className="hidden border-t border-ink-100 lg:block">
          <ul className="container flex h-12 items-center gap-1">
            <li>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="mr-2 flex h-9 items-center gap-2 rounded-full bg-ink-950 pl-3 pr-4 text-small font-semibold text-white transition-[background-color,transform] duration-fast hover:bg-brand-800 active:scale-95"
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                All categories
              </button>
            </li>
            {collections.slice(0, 8).map((c) => (
              <li key={c.slug} className="group/nav relative">
                <NavLink
                  to={`/collections/${c.slug}`}
                  prefetch="intent"
                  className={({ isActive }) =>
                    cn(
                      'relative flex h-12 items-center gap-1 px-3 text-small font-medium transition-colors duration-base',
                      isActive ? 'text-brand-700' : 'text-ink-700 hover:text-ink-950',
                    )
                  }
                >
                  {c.name}
                  {c.children.length > 0 && <ChevronDown className="h-3.5 w-3.5 text-ink-400 transition-transform duration-base group-hover/nav:rotate-180" aria-hidden="true" />}
                  <span className="absolute inset-x-3 bottom-0 h-0.5 origin-center scale-x-0 rounded-full bg-flame-500 transition-transform duration-slow ease-out-expo group-hover/nav:scale-x-100" />
                </NavLink>
                {c.children.length > 0 && (
                  <div className="invisible absolute left-0 top-full z-50 pt-2 opacity-0 transition-[opacity,visibility,transform] delay-75 duration-base ease-out-expo group-focus-within/nav:visible group-focus-within/nav:opacity-100 group-hover/nav:visible group-hover/nav:opacity-100 [transform:translateY(4px)] group-hover/nav:[transform:translateY(0)]">
                    <ul className="min-w-[220px] rounded-card border border-ink-100 bg-white p-2 shadow-e3">
                      {c.children.map((g) => (
                        <li key={g.slug}>
                          <Link to={`/collections/${g.slug}`} prefetch="intent" className="flex rounded-control px-3 py-2 text-small text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-950">
                            {g.name}
                          </Link>
                        </li>
                      ))}
                      <li className="mt-1 border-t border-ink-100 pt-1">
                        <Link to={`/collections/${c.slug}`} className="flex rounded-control px-3 py-2 text-small font-semibold text-brand-700 hover:bg-brand-50">
                          All {c.name.toLowerCase()} →
                        </Link>
                      </li>
                    </ul>
                  </div>
                )}
              </li>
            ))}
            <li className="ml-auto">
              <Link to="/itsolutions" className="flex h-9 items-center rounded-full px-3 text-small font-semibold text-flame-600 transition-colors hover:bg-flame-50">
                IT Solutions
              </Link>
            </li>
          </ul>
        </nav>
      </header>

      {/* Menu sheet (mobile, and "All categories" on desktop) */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen} side="left" title="Shop by category" description="Everything we sell, in one place.">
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
            options={data.currencies.map((c) => ({ value: c.currencyCode, label: c.currencyCode }))}
          />
        </div>
      </Sheet>
    </>
  );
}
