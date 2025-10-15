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

export function getHighestSellingProducts(
  productOptions: ProductListOptions,
  options: QueryOptions
) {
  return sdk.Test_HighestSellingProductsInfo({ options: productOptions }, options);
}

export function getCustomProducts(
  productOptions: ProductListOptions,
  options: QueryOptions
) {
  return sdk.CustomProduct({ options: productOptions }, options);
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
      priceWithTax
      currencyCode
      sku
      stockLevel
      featuredAsset {
        id
        preview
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
      additionalInformation
      youtubeVideoLink
    }
  }
`;

gql`
  query product($slug: String, $id: ID) {
    product(slug: $slug, id: $id) {
      ...DetailedProduct
      collections {
        id
        slug
         productVariants {
                items{
                    product{
                        id
                        slug
                        name
                        description
                        variants {
                            id
                            priceWithTax
                            currencyCode
                            stockLevel
                        }
                        featuredAsset{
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
    productName
    slug
    productAsset {
      id
      preview
    }
    currencyCode
    priceWithTax {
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
query Test_HighestSellingProductsInfo($options: ProductListOptions) {
     products(options: $options) {
    items {
      id
      name
      slug
      variants{
        id
        productId
        price
        currencyCode
        stockLevel
      }
      featuredAsset{
        preview
      }
    }
    totalItems
  }
}`

gql`
query CustomProduct($options : ProductListOptions) {
  products(options: $options) { 
    items{
      id
      name
      slug
      description
      assets {
        source
        preview
      }
      customFields{
        additionalInfo
      }
    }
  }
}
`

//TODO : Once backend is implemented we should get HighestSellingProducts from there using this query
// gql`
//   query HighestSellingProductsInfo {
//     highestSellingProductsInfo(options: {take: 20}) {
//     items {
//       id
//       name
//       slug
//    		variants{
//         id
//         productId
//         price
//         currencyCode
//         stockLevel
//       }
//       featuredAsset{
//         preview
//       }
//     }
//   }
//   }
// `;
