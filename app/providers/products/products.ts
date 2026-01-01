import gql from 'graphql-tag';
import { QueryOptions, sdk } from '../../graphqlWrapper';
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

export function getHighestSellingProducts(take: number, options: QueryOptions) {
  return sdk.HighestSellingProducts({ take }, options);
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

export function getProductsOnSale(options: QueryOptions) {
  return sdk.GetProductsOnSale(undefined, options);
}

export const detailedProductFragment = gql`
  fragment DetailedProduct on Product {
    id
    name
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
      customFields {
        audPrice
        nprPrice
        usdPrice
        specification {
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
    }
    customFields {
      additionalInfo
      youtubeVideoLink
    }
  }
`;
// additionalInformation removed from customFields above
gql`
  query product($slug: String, $id: ID) {
    product(slug: $slug, id: $id) {
      ...DetailedProduct
      collections {
        id
        slug
        productVariants {
          items {
            product {
              id
              slug
              name
              description
              variants {
                id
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
                id
                preview
              }
            }
          }
        }
      }
    }
  }
`;

export const listedProductFragment = gql`
  fragment ListedProduct on SearchResult {
    productId
    productVariantId
    productName
    slug
    productAsset {
      id
      preview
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
      facetValues {
        count
        facetValue {
          id
          name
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
  query searchFacetValues($input: SearchInput!) {
    search(input: $input) {
      totalItems
      facetValues {
        count
        facetValue {
          id
          name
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
  query HighestSellingProducts($take: Int!) {
    highestSellingProduct(take: $take) {
      totalItems
      items {
        id
        name
        slug
        variants {
          id
          isInWishlist
          productId
          price
          currencyCode
          stockLevel
          customFields {
            audPrice
            nprPrice
            usdPrice
          }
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
          currencyCode
          stockLevel
          customFields {
            audPrice
            nprPrice
            usdPrice
          }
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
        customFields {
          additionalInfo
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

gql`
  query GetProductsOnSale {
    getAllProductsOnSale {
      id
      name
      product {
        slug
      }
      featuredAsset {
        preview
      }
      priceWithTax
      currencyCode
      stockLevel
      isInWishlist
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
  }
`;
