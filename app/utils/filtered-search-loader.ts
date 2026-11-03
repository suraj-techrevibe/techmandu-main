import { search, searchFacetValues } from '~/providers/products/products';
import { redirect } from '@remix-run/server-runtime';

import { paginationValidationSchema } from '~/utils/pagination';
import { LoaderFunctionArgs } from '@remix-run/router';
import { SortOrder } from '~/generated/graphql';
import { getExchangeRate } from '~/providers/rates/rate';
import { nprPerUnit } from '~/utils/currency';
import { resolveCurrency } from '~/utils/currency.server';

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
    filteredSearchLoader: async ({ params, request }: LoaderFunctionArgs) => {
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
        const rates = await getExchangeRate({ request });
        const factor = nprPerUnit(currency, rates as any) ?? 1;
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
            collectionSlug: params.slug,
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
              collectionSlug: params.slug,
            },
          },
          { request },
        ),
      ];

      const [result, resultWithoutFacetValueFilters] = await Promise.all(
        resultPromises,
      );
      return {
        term,
        facetValueIds,
        result: result.search,
        resultWithoutFacetValueFilters: resultWithoutFacetValueFilters.search,
        appliedPaginationLimit: zodResult.data.limit,
        appliedPaginationPage: zodResult.data.page,
      };
    },
  };
}
