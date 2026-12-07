import { search, searchFacetValues } from '~/providers/products/products';
import { redirect } from 'react-router';

import { paginationValidationSchema } from '~/utils/pagination';
import { LoaderFunctionArgs } from 'react-router';
import { SortOrder } from '~/generated/graphql';
import { nprPerUnit } from '~/utils/currency';
import { getStorefrontCurrencies, resolveCurrency } from '~/utils/currency.server';
import { isUnlisted, UNLISTED_FACET_VALUE_IDS } from '~/utils/lucky-draw';

/**
 * This loader deals with loading product searches, which is used in both the search page and the
 * category list page.
 */
export function filteredSearchLoaderFromPagination(
  allowedPaginationLimits: Set<number>,
  paginationLimitMinimumDefault: number,
) {
  const searchPaginationSchema = paginationValidationSchema(
    allowedPaginationLimits,
  );

  return {
    validator: searchPaginationSchema,
    filteredSearchLoader: async (
      { params, request }: Pick<LoaderFunctionArgs, 'params' | 'request'>,
      /**
       * Search these collections instead of `params.slug`. Parent collections
       * (e.g. Mobile Phones) have no products of their own, so a category page
       * passes itself plus every descendant.
       */
      collectionSlugs?: string[],
    ) => {
      const collectionFilter = collectionSlugs?.length
        ? { collectionSlugs }
        : { collectionSlug: params.slug };
      const url = new URL(request.url);
      const term = url.searchParams.get('q');
      const facetValueIds = url.searchParams.getAll('fvid');
      const limit =
        url.searchParams.get('limit') ?? paginationLimitMinimumDefault;
      const page = url.searchParams.get('page') ?? 1;

      const sortPrice = url.searchParams.get('sortprice');

      const sortOrder = sortPrice === 'asc' ? SortOrder.Asc : SortOrder.Desc;

      const minPrice = url.searchParams.get('minPrice');
      const maxPrice = url.searchParams.get('maxPrice');

      // The slider is in the visitor's currency, but the search index stores
      // NPR prices, so convert the bounds to NPR minor units.
      let priceRangeWithTax: { min: number; max: number } | undefined;
      if (minPrice && maxPrice) {
        const { currency } = await resolveCurrency(request);
        const factor = nprPerUnit(currency, await getStorefrontCurrencies()) ?? 1;
        priceRangeWithTax = {
          min: Math.floor(Number(minPrice) * factor * 100),
          max: Math.ceil(Number(maxPrice) * factor * 100),
        };
      }

      const zodResult = searchPaginationSchema.safeParse({ limit, page });
      if (!zodResult.success) {
        url.search = '';
        throw redirect(url.href);
      }

      let resultPromises: [
        ReturnType<typeof search>,
        ReturnType<typeof searchFacetValues>,
      ];
      const searchResultPromise = search(
        {
          input: {
            groupByProduct: true,
            term,
            facetValueFilters: [{ or: facetValueIds }],
            ...collectionFilter,
            take: zodResult.data.limit,
            skip: (zodResult.data.page - 1) * zodResult.data.limit,
            ...(sortPrice ? { sort: { price: sortOrder } } : {}),
            ...(priceRangeWithTax ? { priceRangeWithTax } : {}),
          },
        },
        { request },
      );

      resultPromises = [
        searchResultPromise,
        searchFacetValues(
          {
            input: {
              groupByProduct: true,
              term,
              ...collectionFilter,
            },
          },
          { request },
        ),
      ];

      // The price slider's ends: the cheapest and dearest match for the same
      // term, category and facets (ignoring the price filter itself).
      const boundQuery = (order: SortOrder) =>
        search(
          {
            input: {
              groupByProduct: true,
              term,
              facetValueFilters: [{ or: facetValueIds }],
              ...collectionFilter,
              take: 1,
              sort: { price: order },
            },
          },
          { request },
        ).catch(() => null);

      // Unlisted products (e.g. the lucky-draw gift combos) never show in
      // listings. Search can't exclude a facet value, so they're dropped from
      // the page below, and counted here to take them off the totals.
      const unlistedCount = (withFacets: boolean) =>
        search(
          {
            input: {
              groupByProduct: true,
              term,
              facetValueFilters: [...(withFacets ? [{ or: facetValueIds }] : []), { or: UNLISTED_FACET_VALUE_IDS }],
              ...collectionFilter,
              take: 0,
              ...(withFacets && priceRangeWithTax ? { priceRangeWithTax } : {}),
            },
          },
          { request },
        )
          .then((r) => r.search.totalItems)
          .catch(() => 0);
      const filtersApplied = facetValueIds.length > 0 || !!priceRangeWithTax;

      const [[result, resultWithoutFacetValueFilters], low, high, unlistedAll, unlistedFiltered] = await Promise.all([
        Promise.all(resultPromises),
        boundQuery(SortOrder.Asc),
        boundQuery(SortOrder.Desc),
        unlistedCount(false),
        filtersApplied ? unlistedCount(true) : null,
      ]);
      const priceOf = (r: Awaited<ReturnType<typeof boundQuery>>, end: 'min' | 'max') => {
        const p = r?.search.items[0]?.priceWithTax;
        if (!p) return undefined;
        return p.__typename === 'PriceRange' ? p[end] : 'value' in p ? p.value : undefined;
      };
      const listed = result.search.items.filter((item) => !isUnlisted(item));
      const hidden = Math.max(unlistedFiltered ?? unlistedAll, result.search.items.length - listed.length);
      const lo = priceOf(low, 'min');
      const hi = priceOf(high, 'max');
      // Whole units in the visitor's currency, like minPrice/maxPrice.
      const priceBounds =
        lo != null && hi != null && hi > lo ? { min: Math.floor(lo / 100), max: Math.ceil(hi / 100) } : null;
      return {
        term,
        facetValueIds,
        result: { ...result.search, items: listed, totalItems: Math.max(0, result.search.totalItems - hidden) },
        resultWithoutFacetValueFilters: {
          ...resultWithoutFacetValueFilters.search,
          totalItems: Math.max(0, resultWithoutFacetValueFilters.search.totalItems - unlistedAll),
        },
        appliedPaginationLimit: zodResult.data.limit,
        appliedPaginationPage: zodResult.data.page,
        priceBounds,
      };
    },
  };
}
