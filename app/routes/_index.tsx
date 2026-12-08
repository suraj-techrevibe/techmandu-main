import type { LoaderFunctionArgs, MetaFunction } from 'react-router';
import { useLoaderData } from 'react-router';
import {
  BrandGrid,
  CategoryStrip,
  ProductGrid,
  ProductRail,
  Services,
  Showcase,
  StoreFacts,
  type BrandTile,
  type CategoryTile,
} from '~/components/pagoda/home';
import { fromListProduct, fromSearchProduct } from '~/components/pagoda/store-product';
import { APP_META_DESCRIPTION } from '~/constants';
import { SearchQuery, SortOrder } from '~/generated/graphql';
import { getBanner } from '~/providers/channel/channel';
import { getFacets } from '~/providers/facets/facets';
import { getProducts, search, searchFacetValues } from '~/providers/products/products';
import { useRootLoader } from '~/utils/use-root-loader';
import { GIFT_COMBO_SLUGS, isUnlisted } from '~/utils/lucky-draw';

const SECTION_SIZE = 8;
/** Asks for a few extra, so hiding unlisted products still fills a section. */
const SECTION_FETCH = SECTION_SIZE + 3;

/** Drops unlisted products (e.g. the lucky-draw gift combos) from a section. */
function listed<T extends { slug: string }>(list: { items: T[]; totalItems: number }) {
  return { ...list, items: list.items.filter((p) => !isUnlisted(p)).slice(0, SECTION_SIZE) };
}

export const meta: MetaFunction = () => [
  { title: 'TechMandu: genuine phones, laptops and accessories in Nepal' },
  { name: 'description', content: APP_META_DESCRIPTION },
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
      take: SECTION_FETCH,
    },
    { request },
  );
  const newArrivalPromise = getProducts(
    {
      sort: {
        createdAt: SortOrder.Desc,
      },
      take: SECTION_FETCH,
    },
    { request },
  );
  const featuredProductsPromise = getProducts(
    {
      take: SECTION_FETCH,
      filter: {
        isFeatured: { eq: true },
      },
      sort: {
        popularityScore: SortOrder.Desc,
      },
    },
    { request },
  );

  // The Dhyantada combos get their own shelf, in slug order. The other
  // shelves leave them out (they're unlisted everywhere else).
  const comboOrder = (slug: string) => (GIFT_COMBO_SLUGS as readonly string[]).indexOf(slug);
  const combosPromise = getProducts(
    { filter: { slug: { in: [...GIFT_COMBO_SLUGS] } }, take: GIFT_COMBO_SLUGS.length },
    { request },
  )
    .then(({ products }) => [...products.items].sort((a, b) => comboOrder(a.slug) - comboOrder(b.slug)))
    .catch(() => []);

  // Brands that have products, most stocked first.
  const brandsPromise = searchFacetValues({ input: { take: 0, groupByProduct: true } }, { request })
    .then(({ search }) =>
      search.facetValues
        .filter((f) => f.facetValue.facet.name.toLowerCase() === 'brand' && f.count > 0)
        .sort((a, b) => b.count - a.count)
        .map((f): BrandTile => ({ id: f.facetValue.id, name: f.facetValue.name, count: f.count, logo: f.facetValue.customFields?.logo?.preview })),
    )
    .catch(() => [] as BrandTile[]);

  const [
    brands,
    banners,
    featuredProducts,
    popularProducts,
    newArrivalProducts,
    productsOnSale,
    dhyantadaCombos,
  ] = await Promise.all([
    brandsPromise,
    bannersPromise,
    featuredProductsPromise,
    popularProductsPromise,
    newArrivalPromise,
    productOnSalePromise,
    combosPromise,
  ]);

  return {
    brands,
    dhyantadaCombos,
    onSaleFacetId,
    banners,
    featuredProducts: listed(featuredProducts.products),
    popularProducts: listed(popularProducts.products),
    newArrivalProducts: listed(newArrivalProducts.products),
    productsOnSale: productsOnSale?.search?.items.filter((item) => !isUnlisted(item)),
  };
}

export default function Index() {
  const { banners, brands, dhyantadaCombos, onSaleFacetId, featuredProducts, popularProducts, newArrivalProducts, productsOnSale } =
    useLoaderData<typeof loader>();
  const { allCollections } = useRootLoader();

  const featured = (featuredProducts?.items ?? []).map(fromListProduct);
  const popular = (popularProducts?.items ?? []).map(fromListProduct);
  const fresh = (newArrivalProducts?.items ?? []).map(fromListProduct);
  const deals = (productsOnSale ?? []).map(fromSearchProduct);
  const combos = (dhyantadaCombos ?? []).map(fromListProduct);

  // Categories with a photo, below the top level (Mobile Phones, Laptops…).
  const categories: CategoryTile[] = allCollections
    .filter((c) => c.featuredAsset && c.parent?.name && c.parent.name !== '__root_collection__')
    .map((c) => ({ name: c.name, slug: c.slug, image: c.featuredAsset?.preview }));

  // Showcase: the lead featured product, the deepest discount, the newest item.
  const withPhoto = (list: typeof featured) => list.filter((p) => p.images.length);
  const lead = withPhoto(featured)[0] ?? withPhoto(popular)[0];
  const off = (p: (typeof deals)[number]) => (p.compareAt ? 1 - p.price / p.compareAt : 0);
  const deal =
    withPhoto(deals).sort((a, b) => off(b) - off(a))[0] ??
    withPhoto(popular).find((p) => p.href !== lead?.href);
  const newest = withPhoto(fresh).find((p) => p.href !== lead?.href && p.href !== deal?.href);

  return (
    <div className="font-text text-ink-900 antialiased">
      <Showcase banners={banners ?? []} lead={lead} deal={deal} fresh={newest} />
      <CategoryStrip categories={categories} />
      {/* Hidden when none of the three combos exist. */}
      <ProductRail title="Dhyantada Combo" products={combos} />
      <ProductRail title="Deals" products={deals} to={onSaleFacetId ? `/search?fvid=${onSaleFacetId}` : '/search'} />
      <ProductGrid title="Popular right now" products={popular} to="/search" />
      <BrandGrid brands={brands} />
      <ProductRail title="New arrivals" products={fresh} to="/search" />
      <Services />
      <StoreFacts />
    </div>
  );
}
