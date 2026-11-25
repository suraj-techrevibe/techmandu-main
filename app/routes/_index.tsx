import type { LinksFunction, LoaderFunctionArgs, MetaFunction } from 'react-router';
import { useLoaderData } from 'react-router';
import {
  CategoryGrid,
  DealsRail,
  Hero,
  ProductTabs,
  Promos,
  TrustStrip,
  type CategoryTile,
} from '~/components/pagoda/home';
import { fromListProduct, fromSearchProduct } from '~/components/pagoda/store-product';
import { APP_META_DESCRIPTION } from '~/constants';
import { SearchQuery, SortOrder } from '~/generated/graphql';
import { getBanner } from '~/providers/channel/channel';
import { getFacets } from '~/providers/facets/facets';
import { getProducts, search } from '~/providers/products/products';
import { useRootLoader } from '~/utils/use-root-loader';

/** Use the new Pagoda header and footer on this page. */
export const handle = { pagoda: true };

export const meta: MetaFunction = () => [
  { title: 'TechMandu: genuine phones, laptops and accessories in Nepal' },
  { name: 'description', content: APP_META_DESCRIPTION },
];

export const links: LinksFunction = () => [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap',
  },
];

export async function loader({ request }: LoaderFunctionArgs) {
  const facets = await getFacets(
    {
      filter: {
        code: { contains: 'category' },
      },
    },
    { request },
  );

  const onSaleFacetId = facets?.facets?.items?.[0]?.values?.find((value) =>
    value?.code?.includes('on-sale'),
  )?.id;

  const bannersPromise = getBanner({ request });

  let productOnSalePromise: Promise<SearchQuery> = Promise.resolve({
    search: { facetValues: [], items: [], totalItems: 0 },
  });

  if (onSaleFacetId) {
    productOnSalePromise = search(
      {
        input: {
          facetValueFilters: [{ or: [onSaleFacetId] }],
        },
      },
      { request },
    );
  }

  const popularProductsPromise = getProducts(
    {
      sort: {
        popularityScore: SortOrder.Desc,
      },
      take: 8,
    },
    { request },
  );
  const newArrivalPromise = getProducts(
    {
      sort: {
        createdAt: SortOrder.Desc,
      },
      take: 8,
    },
    { request },
  );
  const featuredProductsPromise = getProducts(
    {
      take: 8,
      filter: {
        isFeatured: { eq: true },
      },
      sort: {
        popularityScore: SortOrder.Desc,
      },
    },
    { request },
  );

  const [
    banners,
    featuredProducts,
    popularProducts,
    newArrivalProducts,
    productsOnSale,
  ] = await Promise.all([
    bannersPromise,
    featuredProductsPromise,
    popularProductsPromise,
    newArrivalPromise,
    productOnSalePromise,
  ]);

  return {
    banners,
    featuredProducts: featuredProducts.products,
    popularProducts: popularProducts.products,
    newArrivalProducts: newArrivalProducts.products,
    productsOnSale: productsOnSale?.search?.items,
  };
}

export default function Index() {
  const { featuredProducts, popularProducts, newArrivalProducts, productsOnSale } =
    useLoaderData<typeof loader>();
  const { allCollections } = useRootLoader();

  const featured = (featuredProducts?.items ?? []).map(fromListProduct);
  const popular = (popularProducts?.items ?? []).map(fromListProduct);
  const fresh = (newArrivalProducts?.items ?? []).map(fromListProduct);
  const deals = (productsOnSale ?? []).map(fromSearchProduct);

  // Categories with a photo, below the top level (Mobile Phones, Laptops…).
  const categories: CategoryTile[] = allCollections
    .filter((c) => c.featuredAsset && c.parent?.name && c.parent.name !== '__root_collection__')
    .map((c) => ({ name: c.name, slug: c.slug, image: c.featuredAsset?.preview }));

  return (
    <div className="font-text text-ink-900 antialiased">
      <Hero spotlight={featured.length ? featured : popular} />
      <TrustStrip />
      <CategoryGrid categories={categories} />
      <ProductTabs
        shelves={[
          { value: 'featured', label: 'Featured', products: featured, to: '/search' },
          { value: 'popular', label: 'Popular', products: popular, to: '/search' },
          { value: 'new', label: 'New arrivals', products: fresh, to: '/search' },
        ]}
      />
      <DealsRail products={deals} />
      <Promos />
    </div>
  );
}
