import type { LoaderFunctionArgs, MetaFunction } from 'react-router';
import { useLoaderData } from 'react-router';
import { pagodaFontLinks } from '~/components/pagoda/fonts';
import { ProductListing } from '~/components/pagoda/listing';
import { APP_META_TITLE } from '~/constants';
import { filteredSearchLoaderFromPagination } from '~/utils/filtered-search-loader.server';

export const handle = { pagoda: true };
export const links = pagodaFontLinks;

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => [
  { title: loaderData?.term ? `“${loaderData.term}” - ${APP_META_TITLE}` : `All products - ${APP_META_TITLE}` },
  // Result pages are endless variations; keep them out of the index.
  { name: 'robots', content: 'noindex, follow' },
];

const PAGE_SIZE = 24;
const allowedPaginationLimits = new Set<number>([PAGE_SIZE, 48, 96]);

export const loader = (args: LoaderFunctionArgs) =>
  filteredSearchLoaderFromPagination(allowedPaginationLimits, PAGE_SIZE).filteredSearchLoader(args);

export default function Search() {
  const { result, resultWithoutFacetValueFilters, term, facetValueIds, appliedPaginationPage, appliedPaginationLimit } =
    useLoaderData<typeof loader>();
  return (
    <ProductListing
      eyebrow={term ? 'Search results' : 'Shop'}
      title={term ? <>“{term}”</> : 'All products'}
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: term ? 'Search' : 'All products' }]}
      result={result}
      facets={resultWithoutFacetValueFilters.facetValues}
      facetValueIds={facetValueIds}
      facetTotal={resultWithoutFacetValueFilters.totalItems}
      page={appliedPaginationPage}
      limit={appliedPaginationLimit}
    />
  );
}
