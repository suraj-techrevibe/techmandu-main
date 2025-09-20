import gql from 'graphql-tag';
import { ProductListOptions } from '~/generated/graphql';
import { QueryOptions, sdk } from '~/graphqlWrapper';

export function getHighestSellingProducts(
  productOptions : ProductListOptions,
  options : QueryOptions
) {
    return sdk.Test_HighestSellingProductsInfo({options : productOptions} , options);
}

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
