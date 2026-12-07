import gql from 'graphql-tag';
import { QueryOptions, rawQuery, sdk } from '../../graphqlWrapper';
import { ProductListOptions, SearchQueryVariables } from '~/generated/graphql';

export function search(variables: SearchQueryVariables, options: QueryOptions) {
  return sdk.search(variables, options);
}

export function searchFacetValues(
  variables: SearchQueryVariables,
  options: QueryOptions,
) {
  return sdk.searchFacetValues(variables, options);
}

export function getProductBySlug(slug: string, options: QueryOptions) {
  return sdk.product({ slug }, options);
}

export function getProducts(
  productOptions: ProductListOptions,
  options: QueryOptions,
) {
  return sdk.Products({ options: productOptions }, options);
}

export function getCustomProducts(
  productOptions: ProductListOptions,
  options: QueryOptions,
) {
  return sdk.CustomProduct({ options: productOptions }, options);
}

export function getRelatedProducts(productSlug: string, options: QueryOptions) {
  return sdk.RelatedProducts({ productSlug }, options);
}

export const detailedProductFragment = gql`
  fragment DetailedProduct on Product {
    id
    name
    slug
    description
    collections {
      id
      slug
      name
      breadcrumbs {
        id
        name
        slug
      }
    }
    facetValues {
      facet {
        id
        code
        name
      }
      id
      code
      name
    }
    featuredAsset {
      id
      preview
    }
    assets {
      id
      preview
    }
    optionGroups {
      id
      code
      name
      options {
        id
        code
        name
      }
    }
    variants {
      id
      name
      isInWishlist
      priceWithTax
      currencyCode
      sku
      stockLevel
      featuredAsset {
        id
        preview
      }
      assets {
        id
        preview
      }
      customFields {
        specification {
          isPinned
          key
          value
        }
        return
      }
      prices {
        customFields {
          discountPrice
          discountPercentage
        }
      }
      options {
        id
        code
        name
        groupId
        group {
          id
          code
          name
        }
      }
    }
    customFields {
      youtubeVideoLink
    }
  }
`;
gql`
  query product($slug: String, $id: ID) {
    product(slug: $slug, id: $id) {
      ...DetailedProduct
    }
  }
`;

export const listedProductFragment = gql`
  fragment ListedProduct on SearchResult {
    productId
    productVariantId
    productName
    slug
    inStock
    facetValueIds
    productAsset {
      id
      preview
    }
    prices {
      customFields {
        discountPercentage
        discountPrice
      }
    }
    currencyCode
    priceWithTax {
      __typename
      ... on PriceRange {
        min
        max
      }
      ... on SinglePrice {
        value
      }
    }
  }
`;

gql`
  query search($input: SearchInput!) {
    search(input: $input) {
      totalItems
      items {
        ...ListedProduct
      }
    }
  }
  ${listedProductFragment}
`;

gql`
  query searchFacetValues($input: SearchInput!) {
    search(input: $input) {
      totalItems
      facetValues {
        count
        facetValue {
          id
          name
          customFields {
            logo {
              preview
            }
          }
          facet {
            id
            name
          }
        }
      }
    }
  }
  ${listedProductFragment}
`;

gql`
  query Products($options: ProductListOptions) {
    products(options: $options) {
      items {
        id
        name
        slug
        variants {
          id
          isInWishlist
          productId
          price
          priceWithTax
          currencyCode
          stockLevel
          prices {
            price
            discountPrice
            currencyCode
            customFields {
              discountPrice
              discountPercentage
            }
          }
        }
        featuredAsset {
          preview
        }
      }
      totalItems
    }
  }
`;

gql`
  query CustomProduct($options: ProductListOptions) {
    products(options: $options) {
      items {
        id
        name
        slug
        description
        assets {
          source
          preview
        }
      }
    }
  }
`;

gql`
  query RelatedProducts($productSlug: String!) {
    relatedProducts(productSlug: $productSlug) {
      id
      slug
      name
      variants {
        id
        priceWithTax
        isInWishlist
        productId
        price
        currencyCode
        stockLevel
        prices {
          price
          discountPrice
          currencyCode
          customFields {
            discountPrice
            discountPercentage
          }
        }
      }
      featuredAsset {
        preview
      }
    }
  }
`;

export type ProductPromotion = {
  id: string;
  name: string;
  label: string;
  variantIds: string[];
  orderWide: boolean;
};

/**
 * Live promotions (no coupon needed) on a product. Never fails the page:
 * an older backend without the query just means no badges.
 */
export async function getProductPromotions(productId: string, options: QueryOptions): Promise<ProductPromotion[]> {
  try {
    const res = await rawQuery<{ productPromotions: ProductPromotion[] }>(
      `query productPromotions($productId: ID!) { productPromotions(productId: $productId) { id name label variantIds orderWide } }`,
      { productId },
      options,
    );
    return res.data?.productPromotions ?? [];
  } catch {
    return [];
  }
}

/** variantId → the percentage every shopper gets off it, and the promotion name. */
export type PromotedPrices = Record<string, { percent: number; name: string }>;

/**
 * Variants with an unconditional percentage promotion, so prices can show
 * it up front. Never fails the page: no data just means list prices.
 */
export async function getPromotedPrices(options: QueryOptions): Promise<PromotedPrices> {
  try {
    const res = await rawQuery<{ promotedVariants: { variantId: string; percent: number; name: string }[] }>(
      `query promotedVariants { promotedVariants { variantId percent name } }`,
      undefined,
      options,
    );
    return Object.fromEntries((res.data?.promotedVariants ?? []).map((v) => [v.variantId, { percent: v.percent, name: v.name }]));
  } catch {
    return {};
  }
}
