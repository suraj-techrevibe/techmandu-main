import {
  ChevronRight,
  Coins,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  PackageSearch,
  ReceiptText,
  ShoppingCart,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Form, Link, useLocation, useNavigation } from 'react-router';
import { Breadcrumbs, Button, Sheet } from '~/components/ds';
import { cn } from '~/lib/utils';

type NavItem = { to: string; label: string; short?: string; icon: LucideIcon; end?: boolean };

export const accountNav: NavItem[] = [
  { to: '/account', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/account/history', label: 'Orders', icon: ReceiptText },
  { to: '/account/track-order', label: 'Track order', short: 'Track', icon: PackageSearch },
  { to: '/account/cart', label: 'Cart', icon: ShoppingCart },
  { to: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
];

const crumbFor: Record<string, string> = {
  '/account/history': 'Orders',
  '/account/track-order': 'Track order',
  '/account/cart': 'Cart',
  '/account/wishlist': 'Wishlist',
  '/account/addresses': 'Addresses',
  '/account/password': 'Password',
};

function isActive(pathname: string, item: NavItem) {
  const path = pathname.replace(/\/$/, '') || '/';
  return item.end ? path === item.to : path === item.to || path.startsWith(`${item.to}/`);
}

export function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || '?'
  );
}

export function Avatar({ name, src, size = 'md', className }: { name: string; src?: string | null; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const dims = { sm: 'h-10 w-10 text-small', md: 'h-12 w-12 text-body', lg: 'h-16 w-16 text-title-lg sm:h-20 sm:w-20' }[size];
  return (
    <span
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-600 to-brand-800 font-display font-semibold text-white ring-2 ring-white shadow-e1',
        dims,
        className,
      )}
    >
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : initialsOf(name)}
    </span>
  );
}

function SignOutSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigation = useNavigation();
  const busy = navigation.state !== 'idle' && navigation.formAction === '/api/logout';
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      side="bottom"
      title="Sign out?"
      description="You'll need to sign in again to see your orders and wishlist."
    >
      <Form method="post" action="/api/logout" className="mx-auto grid max-w-md gap-3 pb-[env(safe-area-inset-bottom)] sm:grid-cols-2">
        <Button type="button" variant="outline" size="lg" onClick={() => onOpenChange(false)}>
          Stay signed in
        </Button>
        <Button type="submit" variant="danger" size="lg" loading={busy} leadingIcon={<LogOut className="h-4 w-4" />}>
          Sign out
        </Button>
      </Form>
    </Sheet>
  );
}

/**
 * The signed-in shell: identity card and nav in a sticky sidebar on desktop;
 * on phones a compact identity row and a horizontally scrolling tab bar.
 */
export function AccountShell({
  name,
  email,
  avatarUrl,
  coins,
  children,
}: {
  name: string;
  email: string;
  avatarUrl?: string | null;
  coins?: number | null;
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const [signOut, setSignOut] = useState(false);
  const section = Object.entries(crumbFor).find(([p]) => pathname.startsWith(p))?.[1];
  const crumbs = [{ label: 'Home', href: '/' }, { label: 'My account', href: '/account' }, ...(section ? [{ label: section }] : [])];

  const coinsLink =
    coins != null ? (
      <Link
        to="/tech-coins"
        className="group/coins flex items-center gap-2.5 rounded-control bg-flame-50 px-3 py-2.5 ring-1 ring-flame-100 transition-colors hover:bg-flame-100/70"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-flame-600 shadow-e1">
          <Coins className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-micro uppercase text-flame-700">Tech Coins</span>
          <span className="ds-tabular block text-body font-semibold text-ink-950">{coins.toLocaleString('en-IN')}</span>
        </span>
        <ChevronRight className="h-4 w-4 text-flame-600 transition-transform duration-base group-hover/coins:translate-x-0.5" />
      </Link>
    ) : null;

  return (
    <div className="min-h-[70vh] bg-ink-25 font-text text-ink-900 antialiased">
      <div className="container pb-16 pt-5 sm:pt-8">
        <div>
        <Breadcrumbs items={crumbs} />

        {/* Phone identity row + tab bar */}
        <div className="mt-4 lg:hidden">
          <div className="flex items-center gap-3">
            <Avatar name={name} src={avatarUrl} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-title text-ink-950">{name}</p>
              <p className="truncate text-small text-ink-500">{email}</p>
            </div>
            {coins != null && (
              <Link
                to="/tech-coins"
                className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-flame-50 px-3 text-small font-semibold text-ink-900 ring-1 ring-flame-100"
              >
                <Coins className="h-4 w-4 text-flame-600" aria-hidden="true" />
                <span className="ds-tabular">{coins.toLocaleString('en-IN')}</span>
                <span className="sr-only">Tech Coins</span>
              </Link>
            )}
          </div>
          <nav aria-label="Account" className="-mx-4 mt-4 border-b border-ink-200 px-4">
            <ul className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {accountNav.map((item) => {
                const active = isActive(pathname, item);
                return (
                  <li key={item.to} className="shrink-0">
                    <Link
                      to={item.to}
                      prefetch="intent"
                      preventScrollReset
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative flex h-11 items-center gap-2 px-3 text-small font-semibold transition-colors',
                        active ? 'text-ink-950' : 'text-ink-500 hover:text-ink-900',
                      )}
                    >
                      <item.icon className={cn('h-4 w-4', active ? 'text-brand-700' : 'text-ink-400')} aria-hidden="true" />
                      {item.short ?? item.label}
                      <span
                        className={cn(
                          'absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-700 transition-transform duration-slow ease-out-expo',
                          active ? 'scale-x-100' : 'scale-x-0',
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
              <li className="shrink-0">
                <button
                  type="button"
                  onClick={() => setSignOut(true)}
                  className="flex h-11 items-center gap-2 px-3 text-small font-semibold text-ink-500 hover:text-danger-600"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </button>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start">
          {/* Desktop sidebar */}
          <aside className="sticky top-28 hidden overflow-hidden rounded-card bg-white shadow-e1 ring-1 ring-ink-100 lg:block">
            <div className="relative bg-brand-950 px-5 pb-5 pt-6 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_90%_at_100%_0%,theme(colors.flame.500/0.28),transparent_60%),radial-gradient(70%_80%_at_0%_100%,theme(colors.brand.500/0.4),transparent_60%)]"
              />
              <div className="relative flex items-center gap-3">
                <Avatar name={name} src={avatarUrl} />
                <div className="min-w-0">
                  <p className="truncate font-display text-title text-white">{name}</p>
                  <p className="truncate text-small text-brand-200">{email}</p>
                </div>
              </div>
            </div>
            <div className="p-3">
              {coinsLink && <div className="mb-3">{coinsLink}</div>}
              <nav aria-label="Account">
                <ul className="grid gap-0.5">
                  {accountNav.map((item) => {
                    const active = isActive(pathname, item);
                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          prefetch="intent"
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'group/nav relative flex h-11 items-center gap-3 rounded-control px-3 text-body font-medium transition-colors duration-base',
                            active ? 'bg-brand-50 text-brand-800' : 'text-ink-700 hover:bg-ink-50 hover:text-ink-950',
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'absolute inset-y-2.5 left-0 w-[3px] origin-center rounded-full bg-brand-700 transition-transform duration-slow ease-out-expo',
                              active ? 'scale-y-100' : 'scale-y-0',
                            )}
                          />
                          <item.icon className={cn('h-[18px] w-[18px]', active ? 'text-brand-700' : 'text-ink-400 group-hover/nav:text-ink-600')} />
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              <div className="mt-3 border-t border-ink-100 pt-3">
                <button
                  type="button"
                  onClick={() => setSignOut(true)}
                  className="flex h-11 w-full items-center gap-3 rounded-control px-3 text-body font-medium text-ink-600 transition-colors hover:bg-danger-50 hover:text-danger-700"
                >
                  <LogOut className="h-[18px] w-[18px]" />
                  Sign out
                </button>
              </div>
            </div>
          </aside>

          <main className="min-w-0">{children}</main>
        </div>
        </div>
      </div>
      <SignOutSheet open={signOut} onOpenChange={setSignOut} />
    </div>
  );
}

/** Title row each account page opens with. */
export function AccountHeading({
  title,
  lede,
  actions,
  back,
}: {
  title: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  back?: { to: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && (
          <Link
            to={back.to}
            className="-ml-1 mb-2 inline-flex h-10 items-center gap-1 rounded-control px-1 text-small font-semibold text-ink-500 transition-colors hover:text-ink-950"
          >
            <ChevronRight className="h-4 w-4 rotate-180" aria-hidden="true" />
            {back.label}
          </Link>
        )}
        <h1 className="font-display text-display-lg text-ink-950">{title}</h1>
        {lede && <p className="mt-1.5 text-body-lg text-ink-600">{lede}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
