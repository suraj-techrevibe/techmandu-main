import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { PageHeader } from '~/components/pagoda/page';
import { useRootLoader } from '~/utils/use-root-loader';

/**
 * Every top-level category as a photo card, with its subcategories as chips
 * underneath. Built from the root loader's collections, so it costs no extra
 * request.
 */
export function CategoryDirectory() {
  const root = useRootLoader();
  const all = root?.allCollections ?? [];
  const bySlug = new Map(all.map((c) => [c.slug, c]));
  // The same categories as the main menu: the children of each nav root
  // ("Technology" holds Laptops, Phones…), each with its own subcategories.
  const top = (root?.topLevelCollections ?? [])
    .flatMap((t) => (t.children?.length ? t.children : [t]))
    .filter((c) => c.customFields?.showInNavBar !== false)
    .map((c) => ({ ...c, featuredAsset: bySlug.get(c.slug)?.featuredAsset }));

  return (
    <div className="font-text text-ink-900 antialiased">
      <PageHeader
        crumbs={[{ label: 'Categories' }]}
        eyebrow="Browse"
        title="All categories"
        lede="Phones, laptops, accessories and more, all in one place."
      />
      <div className="container py-8 sm:py-12">
        <ul className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {top.map((c, i) => {
            const children = ((c as { children?: typeof c.children }).children ?? []).filter((k) => k.customFields?.showInNavBar !== false);
            return (
              <li
                key={c.id}
                className="group/cat flex animate-rise flex-col overflow-hidden rounded-card bg-white shadow-e1 ring-1 ring-ink-100 transition-[box-shadow,transform] duration-base ease-out-expo hover:-translate-y-0.5 hover:shadow-e3"
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              >
                <Link to={`/collections/${c.slug}`} prefetch="intent" className="relative flex items-center gap-4 p-5">
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-ink-50">
                    {c.featuredAsset?.preview ? (
                      <img
                        src={`${c.featuredAsset.preview}?preset=small&format=webp`}
                        alt=""
                        loading={i < 6 ? 'eager' : 'lazy'}
                        className="h-16 w-16 object-contain mix-blend-multiply transition-transform duration-slow ease-spring group-hover/cat:scale-110"
                      />
                    ) : (
                      <span className="font-display text-display-lg text-ink-300">{c.name.charAt(0)}</span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-title-lg text-ink-950">{c.name}</span>
                    {children.length > 0 && (
                      <span className="mt-0.5 block text-small text-ink-500">
                        {children.length} subcategor{children.length === 1 ? 'y' : 'ies'}
                      </span>
                    )}
                  </span>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-ink-300 transition-[color,transform] duration-base ease-out-expo group-hover/cat:-translate-y-0.5 group-hover/cat:translate-x-0.5 group-hover/cat:text-flame-600" />
                </Link>
                {children.length > 0 && (
                  <ul className="flex flex-wrap gap-2 border-t border-ink-100 bg-ink-25 p-4">
                    {children.map((k) => {
                      const img = bySlug.get(k.slug)?.featuredAsset?.preview;
                      return (
                        <li key={k.id}>
                          <Link
                            to={`/collections/${k.slug}`}
                            prefetch="intent"
                            className="flex h-10 items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3.5 text-small font-medium text-ink-800 ring-1 ring-ink-200 transition-[box-shadow,color] duration-base hover:text-brand-700 hover:ring-ink-300"
                          >
                            <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-ink-50">
                              {img ? (
                                <img src={`${img}?preset=thumb&format=webp`} alt="" loading="lazy" className="h-6 w-6 object-contain mix-blend-multiply" />
                              ) : (
                                <span className="text-micro text-ink-400">{k.name.charAt(0)}</span>
                              )}
                            </span>
                            {k.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
