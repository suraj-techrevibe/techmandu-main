import type { LoaderFunctionArgs, MetaFunction } from 'react-router';
import { useLoaderData } from 'react-router';
import { pagodaFontLinks } from '~/components/pagoda/fonts';
import { ProductListing } from '~/components/pagoda/listing';
import { APP_META_TITLE } from '~/constants';
import { filteredSearchLoaderFromPagination } from '~/utils/filtered-search-loader.server';
import { sdk } from '../graphqlWrapper';

export const handle = { pagoda: true };
export const links = pagodaFontLinks;

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => {
  const name = loaderData?.collection.name;
  return [
    { title: name ? `${name} - ${APP_META_TITLE}` : APP_META_TITLE },
    ...(name ? [{ name: 'description', content: `Shop ${name.toLowerCase()} at TechMandu: genuine products, delivered across Nepal.` }] : []),
  ];
};

const PAGE_SIZE = 24;
const allowedPaginationLimits = new Set<number>([PAGE_SIZE, 48, 96]);

export async function loader({ params, request }: LoaderFunctionArgs) {
  const collection = (await sdk.collection({ slug: params.slug }, { request })).collection;
  if (!collection?.id || !collection?.name) {
    throw new Response('Not Found', { status: 404 });
  }

  // Parent collections (e.g. Mobile Phones) hold no products themselves, so
  // search the collection together with every descendant.
  const slugs = [
    collection.slug,
    ...(collection.children ?? []).flatMap((c) => [
      c.slug,
      ...(c.children ?? []).flatMap((g) => [g.slug, ...(g.children ?? []).map((x) => x.slug)]),
    ]),
  ];

  const listing = await filteredSearchLoaderFromPagination(allowedPaginationLimits, PAGE_SIZE).filteredSearchLoader(
    { params, request },
    slugs,
  );
  return { collection, ...listing };
}

export default function CollectionSlug() {
  const { collection, result, resultWithoutFacetValueFilters, facetValueIds, appliedPaginationPage, appliedPaginationLimit } =
    useLoaderData<typeof loader>();
  const crumbs = collection.breadcrumbs.filter((b) => b.name !== '__root_collection__');

  return (
    <ProductListing
      eyebrow={crumbs.length > 1 ? crumbs[crumbs.length - 2].name : 'Category'}
      title={collection.name}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        ...crumbs.map((b) => ({ label: b.name, href: `/collections/${b.slug}` })),
      ]}
      subcategories={(collection.children ?? []).map((c) => ({ name: c.name, slug: c.slug, image: c.featuredAsset?.preview }))}
      result={result}
      facets={resultWithoutFacetValueFilters.facetValues}
      facetValueIds={facetValueIds}
      facetTotal={resultWithoutFacetValueFilters.totalItems}
      page={appliedPaginationPage}
      limit={appliedPaginationLimit}
    />
  );
}
