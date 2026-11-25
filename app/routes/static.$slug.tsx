import type { LoaderFunctionArgs, MetaFunction } from 'react-router';
import { data, Link, useLoaderData } from 'react-router';
import NotFoundPage from '~/components/NotFoundPage';
import { PageHeader, Prose } from '~/components/pagoda/page';
import { APP_META_TITLE } from '~/constants';
import { cn } from '~/lib/utils';
import { getStaticPage } from '~/providers/pages/pages';
import { useRootLoader } from '~/utils/use-root-loader';

export async function loader({ params }: LoaderFunctionArgs) {
  try {
    const pageDetails = await getStaticPage(params.slug!);
    if (pageDetails) return { pageDetails };
  } catch (e) {
    // Vendure answers an unknown slug with ENTITY_NOT_FOUND; anything else is a real failure.
    if (!String(e).includes('ENTITY_NOT_FOUND')) throw e;
  }
  return data({ pageDetails: null }, { status: 404 });
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => [
  { title: loaderData?.pageDetails?.title ? `${loaderData.pageDetails.title} - ${APP_META_TITLE}` : APP_META_TITLE },
];

export default function StaticPage() {
  const { pageDetails } = useLoaderData<typeof loader>();
  const pages = useRootLoader()?.staticPages?.items ?? [];
  if (!pageDetails) return <NotFoundPage />;

  // Pages in the same group (e.g. Policies) as a side nav.
  const group = pages.find((p) => p.slug === pageDetails.slug)?.group;
  const siblings = group ? pages.filter((p) => p.group?.slug === group.slug) : [];

  return (
    <div className="font-text text-ink-900 antialiased">
      <PageHeader
        crumbs={[...(group ? [{ label: group.name }] : []), { label: pageDetails.title }]}
        eyebrow={group?.name}
        title={pageDetails.title}
      />
      <div className={cn('container grid gap-10 py-10 sm:py-14', siblings.length > 1 && 'lg:grid-cols-[240px_minmax(0,1fr)]')}>
        {siblings.length > 1 && (
          <nav aria-label={group?.name} className="lg:sticky lg:top-28 lg:self-start">
            <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1 lg:px-0">
              {siblings.map((p) => {
                const active = p.slug === pageDetails.slug;
                return (
                  <li key={p.id} className="shrink-0">
                    <Link
                      to={`/static/${p.slug}`}
                      prefetch="intent"
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex h-10 items-center whitespace-nowrap rounded-full px-4 text-small font-medium transition-colors duration-base lg:rounded-control lg:px-3',
                        active ? 'bg-brand-700 text-white lg:bg-brand-50 lg:text-brand-800' : 'bg-ink-50 text-ink-700 hover:text-ink-950 lg:bg-transparent lg:hover:bg-ink-50',
                      )}
                    >
                      {p.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
        <article className="min-w-0 max-w-3xl">
          <Prose html={pageDetails.content || ''} />
        </article>
      </div>
    </div>
  );
}
