import gql from 'graphql-tag';
import { QueryOptions, sdk } from '~/graphqlWrapper';

export function getHighestSellingProducts() {
    return sdk.Test_HighestSellingProductsInfo();
}

gql`
query Test_HighestSellingProductsInfo {
     products(options: {take: 20}) {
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
