import { ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { PageHeader } from '~/components/pagoda/page';
import { useRootLoader } from '~/utils/use-root-loader';

const tints = ['bg-brand-50', 'bg-flame-50', 'bg-ink-100', 'bg-success-50', 'bg-warning-50', 'bg-brand-100'];

/**
 * Two tiers, so every card is the same shape:
 * 1. a grid of identical photo tiles, one per category;
 * 2. a directory where each category lists its subcategories, in balanced
 *    columns that never leave a ragged hole.
 * Built from the root loader's collections, so it costs no extra request.
 */
export function CategoryDirectory() {
  const root = useRootLoader();
  const all = root?.allCollections ?? [];
  const bySlug = new Map(all.map((c) => [c.slug, c]));
  // The same categories as the main menu: the children of each nav root
  // ("Technology" holds Laptops, Phones…), each with its own subcategories.
  const categories = (root?.topLevelCollections ?? [])
    .flatMap((t) => (t.children?.length ? t.children : [t]))
    .filter((c) => c.customFields?.showInNavBar !== false)
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      image: bySlug.get(c.slug)?.featuredAsset?.preview,
      children: ((c as { children?: typeof c.children }).children ?? [])
        .filter((k) => k.customFields?.showInNavBar !== false)
        .map((k) => ({ id: k.id, name: k.name, slug: k.slug, image: bySlug.get(k.slug)?.featuredAsset?.preview })),
    }))
    // The catalogue has the same category under two roots (e.g. Printings):
    // keep the first, which is the one the menu shows.
    .filter((c, i, list) => list.findIndex((o) => o.slug === c.slug || o.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === i);
  const withSubs = categories.filter((c) => c.children.length > 0);

  return (
    <div className="font-text text-ink-900 antialiased">
      <PageHeader
        crumbs={[{ label: 'Categories' }]}
        eyebrow="Browse"
        title="All categories"
        lede="Phones, laptops, accessories and more, all in one place."
      />

      {/* 1. Category tiles: all the same size. */}
      <section aria-label="Categories" className="container py-8 sm:py-12">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((c, i) => (
            <li key={c.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}>
              <Link
                to={`/collections/${c.slug}`}
                prefetch="intent"
                className="group/tile flex h-full flex-col overflow-hidden rounded-card bg-white shadow-e1 ring-1 ring-ink-100 transition-[box-shadow,transform] duration-base ease-out-expo hover:-translate-y-1 hover:shadow-e3"
              >
                <span className={`flex aspect-[4/3] shrink-0 items-center justify-center overflow-hidden ${tints[i % tints.length]}`}>
                  {c.image ? (
                    <img
                      src={`${c.image}?preset=medium&format=webp`}
                      alt=""
                      loading={i < 8 ? 'eager' : 'lazy'}
                      className="h-[70%] w-[70%] object-contain mix-blend-multiply transition-transform duration-slow ease-spring group-hover/tile:scale-110"
                    />
                  ) : (
                    <span className="font-display text-display-xl text-ink-300">{c.name.charAt(0)}</span>
                  )}
                </span>
                <span className="flex flex-1 items-center justify-between gap-2 p-4">
                  <span className="min-w-0">
                    <span className="block truncate font-display text-title text-ink-950">{c.name}</span>
                    <span className="block text-small text-ink-500">
                      {c.children.length ? `${c.children.length} subcategor${c.children.length === 1 ? 'y' : 'ies'}` : 'Shop all'}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-300 transition-[color,transform] duration-base ease-out-expo group-hover/tile:translate-x-0.5 group-hover/tile:text-flame-600" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Subcategory directory. */}
      {withSubs.length > 0 && (
        <section aria-labelledby="dir-title" className="border-t border-ink-100 bg-ink-25">
          <div className="container py-12 sm:py-16">
            <h2 id="dir-title" className="font-display text-display-lg text-ink-950">
              Browse by subcategory
            </h2>
            <div className="mt-8 gap-6 [column-fill:balance] sm:columns-2 lg:columns-3 xl:columns-4">
              {withSubs.map((c) => (
                <div key={c.id} className="mb-6 break-inside-avoid rounded-card bg-white p-5 ring-1 ring-ink-100">
                  <Link to={`/collections/${c.slug}`} prefetch="intent" className="group/h flex items-center justify-between gap-2">
                    <span className="font-display text-title text-ink-950 group-hover/h:text-brand-700">{c.name}</span>
                    <span className="text-small font-semibold text-brand-700 opacity-0 transition-opacity group-hover/h:opacity-100">View all</span>
                  </Link>
                  <ul className="mt-3 grid gap-0.5">
                    {c.children.map((k) => (
                      <li key={k.id}>
                        <Link
                          to={`/collections/${k.slug}`}
                          prefetch="intent"
                          className="group/s -mx-2 flex h-11 items-center gap-3 rounded-control px-2 text-body text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-950"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-ink-50">
                            {k.image ? (
                              <img src={`${k.image}?preset=thumb&format=webp`} alt="" loading="lazy" className="h-6 w-6 object-contain mix-blend-multiply" />
                            ) : (
                              <span className="text-micro text-ink-400">{k.name.charAt(0)}</span>
                            )}
                          </span>
                          <span className="min-w-0 flex-1 truncate">{k.name}</span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-ink-300 transition-transform duration-base group-hover/s:translate-x-0.5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
