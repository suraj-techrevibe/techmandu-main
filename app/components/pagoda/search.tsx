import { ArrowUpRight, Search as SearchIcon, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Form, Link, useFetcher, useNavigate, useSearchParams } from 'react-router';
import { formatMoney, Kbd, Spinner } from '~/components/ds';
import { cn } from '~/lib/utils';
import type { action as searchAction } from '~/routes/api.search';

type Suggestion = {
  slug: string;
  productName: string;
  productAsset?: { preview: string } | null;
  currencyCode: string;
  priceWithTax: { __typename?: string; value?: number; min?: number };
};

const popular = ['iPhone', 'Power bank', 'AirPods', 'MacBook', 'Samsung'];

/**
 * Header search: suggestions after two characters (debounced), arrow keys to
 * move, Enter to open, Esc to close, ⌘K / Ctrl+K or "/" to focus from
 * anywhere. Submitting goes to the full results page.
 */
export function PagodaSearch({ className, autoFocus }: { className?: string; autoFocus?: boolean }) {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const fetcher = useFetcher<typeof searchAction>();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  const term = q.trim();
  useEffect(() => {
    if (term.length < 2) return;
    const t = setTimeout(() => fetcher.submit({ q: term }, { method: 'post', action: '/api/search' }), 180);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement)?.tagName ?? '');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        input.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = (term.length >= 2 ? ((fetcher.data as { data?: Suggestion[] } | undefined)?.data ?? []) : []) as Suggestion[];
  const loading = fetcher.state !== 'idle';
  const showPanel = open && (term.length < 2 || results.length > 0 || loading || fetcher.data !== undefined);

  const go = (slug: string) => {
    setOpen(false);
    navigate(`/products/${slug}`);
  };

  return (
    <div className={cn('relative', className)}>
      <Form
        method="get"
        action="/search"
        role="search"
        onSubmit={(e) => {
          if (active >= 0 && results[active]) {
            e.preventDefault();
            go(results[active].slug);
          } else setOpen(false);
        }}
      >
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search products
        </label>
        <div
          className={cn(
            'group/search flex h-12 items-center gap-3 rounded-full border bg-ink-50 pl-4 pr-1.5 transition-[background-color,border-color,box-shadow] duration-base ease-out-expo',
            open ? 'border-brand-500 bg-white shadow-focus' : 'border-transparent hover:border-ink-200 hover:bg-white',
          )}
        >
          <SearchIcon className={cn('h-[18px] w-[18px] shrink-0 transition-colors', open ? 'text-brand-600' : 'text-ink-400')} aria-hidden="true" />
          <input
            ref={input}
            id={`${listId}-input`}
            name="q"
            value={q}
            autoFocus={autoFocus}
            autoComplete="off"
            role="combobox"
            aria-expanded={showPanel}
            aria-controls={listId}
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            placeholder="Search phones, laptops, accessories…"
            onChange={(e) => {
              setQ(e.target.value);
              setActive(-1);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 120)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(results.length - 1, a + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(-1, a - 1));
              } else if (e.key === 'Escape') {
                setOpen(false);
                input.current?.blur();
              }
            }}
            className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 font-text focus:ring-0 text-body text-ink-950 placeholder:text-ink-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {loading && <Spinner className="h-4 w-4 text-ink-400" />}
          {q && !loading && (
            <button
              type="button"
              aria-label="Clear search"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQ('');
                input.current?.focus();
              }}
              className="flex h-8 w-8 animate-rise items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-900"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          {!q && (
            <span className="hidden items-center gap-1 pr-2 lg:flex" aria-hidden="true">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </span>
          )}
          <button
            type="submit"
            className="hidden h-9 items-center rounded-full bg-brand-700 px-4 text-small font-semibold text-white transition-[background-color,transform] duration-fast hover:bg-brand-800 active:scale-95 sm:flex"
          >
            Search
          </button>
        </div>
      </Form>

      {showPanel && (
        <div
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-[calc(100%+8px)] z-[60] animate-rise overflow-hidden rounded-card border border-ink-100 bg-white p-2 shadow-e3"
        >
          {term.length < 2 ? (
            <div className="p-2">
              <p className="px-1 pb-2 text-micro uppercase text-ink-500">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {popular.map((p) => (
                  <Link
                    key={p}
                    to={`/search?q=${encodeURIComponent(p)}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setOpen(false)}
                    className="inline-flex h-8 items-center rounded-full border border-ink-200 px-3 text-small font-medium text-ink-700 transition-colors hover:border-ink-300 hover:bg-ink-50"
                  >
                    {p}
                  </Link>
                ))}
              </div>
            </div>
          ) : results.length === 0 && !loading ? (
            <p className="p-3 text-body text-ink-500">
              No matches for “{term}”. Try a brand or product type.
            </p>
          ) : (
            <ul className="max-h-[60vh] overflow-y-auto">
              {results.map((r, i) => {
                const price = r.priceWithTax.value ?? r.priceWithTax.min ?? 0;
                return (
                  <li
                    key={r.slug}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(r.slug)}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-control p-2 transition-colors duration-fast',
                      i === active ? 'bg-ink-50' : 'hover:bg-ink-50',
                    )}
                  >
                    <span className="h-12 w-12 shrink-0 rounded-[8px] bg-ink-50 p-1">
                      {r.productAsset && (
                        <img src={`${r.productAsset.preview}?preset=thumb&format=webp`} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body font-medium text-ink-900">{r.productName}</span>
                      <span className="ds-tabular block text-small text-ink-500">{formatMoney(price, r.currencyCode)}</span>
                    </span>
                    <ArrowUpRight className={cn('h-4 w-4 text-ink-300 transition-transform duration-base', i === active && 'translate-x-0.5 -translate-y-0.5 text-brand-600')} />
                  </li>
                );
              })}
              <li className="mt-1 border-t border-ink-100 pt-1">
                <Link
                  to={`/search?q=${encodeURIComponent(term)}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-control p-2 text-small font-semibold text-brand-700 hover:bg-brand-50"
                >
                  See all results for “{term}”
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
