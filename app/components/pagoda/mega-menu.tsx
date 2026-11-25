import { ArrowRight, ChevronRight, LayoutGrid } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router';
import { cn } from '~/lib/utils';

export type MegaCategory = {
  name: string;
  slug: string;
  image?: string;
  children: { name: string; slug: string; image?: string }[];
};

const OPEN_DELAY = 90;
const CLOSE_DELAY = 180;
const tints = ['bg-brand-50', 'bg-flame-50', 'bg-ink-100', 'bg-success-50', 'bg-warning-50'];

/**
 * Category row + full-width mega panel. Hover intent (short open delay, a
 * grace period on close) keeps it from flickering as the pointer crosses the
 * row; the rail on the left switches categories without closing the panel.
 */
export function MegaMenu({ categories, onAllCategories }: { categories: MegaCategory[]; onAllCategories: () => void }) {
  const [active, setActive] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const location = useLocation();

  const open = (slug: string, immediate = false) => {
    clearTimeout(closeTimer.current);
    clearTimeout(openTimer.current);
    if (active || immediate) setActive(slug);
    else openTimer.current = setTimeout(() => setActive(slug), OPEN_DELAY);
  };
  const close = () => {
    clearTimeout(openTimer.current);
    closeTimer.current = setTimeout(() => setActive(null), CLOSE_DELAY);
  };
  useEffect(() => {
    if (active) setShown(active);
  }, [active]);
  useEffect(() => setActive(null), [location.pathname, location.search]);
  useEffect(() => () => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
  }, []);
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  // The header's backdrop-filter would trap a fixed overlay, so portal it to <body>.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const current = categories.find((c) => c.slug === shown) ?? categories[0];
  const isOpen = !!active;

  return (
    <>
      <nav aria-label="Categories" className="relative hidden border-t border-ink-100 lg:block" onMouseLeave={close}>
        <ul className="container flex h-12 items-center gap-1">
          <li>
            <button
              type="button"
              onClick={onAllCategories}
              onMouseEnter={close}
              className="mr-2 flex h-9 items-center gap-2 rounded-full bg-ink-950 pl-3 pr-4 text-small font-semibold text-white transition-[background-color,transform] duration-fast hover:bg-brand-800 active:scale-95"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              All categories
            </button>
          </li>
          {categories.slice(0, 8).map((c) => (
            <li key={c.slug} onMouseEnter={() => open(c.slug)}>
              <NavLink
                to={`/collections/${c.slug}`}
                prefetch="intent"
                onFocus={() => open(c.slug, true)}
                aria-expanded={active === c.slug}
                className={({ isActive }) =>
                  cn(
                    'relative flex h-12 items-center px-3 text-small font-medium transition-colors duration-base',
                    active === c.slug || isActive ? 'text-ink-950' : 'text-ink-600 hover:text-ink-950',
                  )
                }
              >
                {c.name}
                <span
                  className={cn(
                    'absolute inset-x-3 bottom-0 h-0.5 origin-center rounded-full bg-flame-500 transition-transform duration-slow ease-out-expo',
                    active === c.slug ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </NavLink>
            </li>
          ))}
          <li className="ml-auto" onMouseEnter={close}>
            <Link to="/itsolutions" className="flex h-9 items-center rounded-full px-3 text-small font-semibold text-flame-600 transition-colors hover:bg-flame-50">
              IT Solutions
            </Link>
          </li>
        </ul>

        {/* Panel */}
        <div
          onMouseEnter={() => clearTimeout(closeTimer.current)}
          className={cn(
            'absolute inset-x-0 top-full z-50 origin-top border-t border-ink-100 bg-white shadow-e4 transition-[opacity,transform,visibility] duration-slow ease-out-expo',
            isOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0',
          )}
        >
          {current && (
            <div className="container grid grid-cols-[230px_1fr_300px] gap-8 py-8">
              {/* Rail */}
              <ul className="-ml-3 flex flex-col gap-0.5 border-r border-ink-100 pr-4">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      to={`/collections/${c.slug}`}
                      onMouseEnter={() => setActive(c.slug)}
                      className={cn(
                        'group/rail flex items-center justify-between rounded-control px-3 py-2.5 text-body transition-colors duration-fast',
                        c.slug === current.slug ? 'bg-ink-50 font-semibold text-ink-950' : 'text-ink-600 hover:text-ink-950',
                      )}
                    >
                      {c.name}
                      <ChevronRight
                        className={cn('h-4 w-4 transition-[transform,opacity] duration-base', c.slug === current.slug ? 'translate-x-0 opacity-100 text-flame-600' : '-translate-x-1 opacity-0')}
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Subcategories */}
              <div key={current.slug} className="animate-rise">
                <div className="mb-5 flex items-baseline justify-between">
                  <h3 className="font-display text-title-lg text-ink-950">{current.name}</h3>
                  <Link to={`/collections/${current.slug}`} className="group/all inline-flex items-center gap-1 text-small font-semibold text-brand-700">
                    Shop all
                    <ArrowRight className="h-4 w-4 transition-transform duration-base group-hover/all:translate-x-1" />
                  </Link>
                </div>
                {current.children.length === 0 ? (
                  <p className="text-body text-ink-500">Everything in {current.name.toLowerCase()}, in one place.</p>
                ) : current.children.length <= 6 ? (
                  // Few subcategories: big photo tiles.
                  <ul className="grid grid-cols-3 gap-3">
                    {current.children.map((g, i) => (
                      <li key={g.slug} className="animate-rise" style={{ animationDelay: `${i * 35}ms` }}>
                        <Link
                          to={`/collections/${g.slug}`}
                          prefetch="intent"
                          className={cn(
                            'group/tile flex aspect-[5/4] flex-col justify-between overflow-hidden rounded-card p-4 transition-[transform,box-shadow] duration-slow ease-out-expo hover:-translate-y-0.5 hover:shadow-e2',
                            tints[i % tints.length],
                          )}
                        >
                          <span className="text-body font-semibold text-ink-900">{g.name}</span>
                          <span className="flex flex-1 items-center justify-center">
                            {g.image ? (
                              <img src={`${g.image}?preset=small&format=webp`} alt="" loading="lazy" className="max-h-[120px] w-auto object-contain mix-blend-multiply transition-transform duration-slower ease-out-expo group-hover/tile:-rotate-3 group-hover/tile:scale-110" />
                            ) : (
                              <span className="font-display text-display-lg text-ink-300">{g.name.charAt(0)}</span>
                            )}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  // Many subcategories: compact thumbnail list.
                  <ul className="grid grid-cols-3 gap-2 xl:grid-cols-4">
                    {current.children.slice(0, 16).map((g, i) => (
                      <li key={g.slug} className="animate-rise" style={{ animationDelay: `${i * 20}ms` }}>
                        <Link
                          to={`/collections/${g.slug}`}
                          prefetch="intent"
                          className="group/tile flex items-center gap-3 rounded-card p-2 transition-colors duration-fast hover:bg-ink-50"
                        >
                          <span className={cn('flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[12px]', tints[i % tints.length])}>
                            {g.image ? (
                              <img src={`${g.image}?preset=thumb&format=webp`} alt="" loading="lazy" className="h-11 w-11 object-contain mix-blend-multiply transition-transform duration-slow ease-spring group-hover/tile:scale-110" />
                            ) : (
                              <span className="font-display text-title text-ink-500">{g.name.charAt(0)}</span>
                            )}
                          </span>
                          <span className="text-small font-medium text-ink-800 group-hover/tile:text-ink-950">{g.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Feature card */}
              <Link
                key={`f-${current.slug}`}
                to={`/collections/${current.slug}`}
                className="group/feat relative isolate flex min-h-[260px] animate-rise flex-col justify-end overflow-hidden rounded-sheet bg-brand-950 p-6 text-white"
              >
                <div className="absolute -right-16 -top-16 -z-10 h-56 w-56 rounded-full bg-flame-600/40 blur-[70px] transition-transform duration-slower ease-out-expo group-hover/feat:scale-125" aria-hidden="true" />
                {current.image && (
                  <img
                    src={`${current.image}?preset=medium&format=webp`}
                    alt=""
                    className="absolute right-4 top-6 -z-10 max-h-[150px] w-auto object-contain drop-shadow-2xl transition-transform duration-slower ease-out-expo group-hover/feat:-translate-y-1 group-hover/feat:scale-105"
                  />
                )}
                <p className="text-micro uppercase text-brand-300">Explore</p>
                <p className="mt-1 font-display text-title-lg">{current.name}</p>
                <span className="mt-3 inline-flex items-center gap-2 text-small font-semibold text-flame-300">
                  {current.children.length ? `${current.children.length} categories` : 'Shop now'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-base group-hover/feat:translate-x-1" />
                </span>
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Dim the page while the panel is open. */}
      {mounted &&
        createPortal(
          <div
            aria-hidden="true"
            onMouseEnter={close}
            className={cn(
              'fixed inset-0 z-40 hidden bg-ink-950/25 transition-opacity duration-slow lg:block',
              isOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
          />,
          document.body,
        )}
    </>
  );
}
