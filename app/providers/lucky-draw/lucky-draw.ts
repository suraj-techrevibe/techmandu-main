import gql from 'graphql-tag';
import { QueryOptions, sdk } from '~/graphqlWrapper';

/** A gift combo, loaded by slug: the combos sit in a private collection. */
export function getGiftComboProduct(slug: string, options: QueryOptions) {
  return sdk.giftComboProduct({ slug }, options).then((r) => r.product);
}

/** The signed-in customer's recent orders, to find a gift already redeemed. */
export function getRecentCustomerOrders(options: QueryOptions) {
  return sdk.recentCustomerOrders(undefined, options).then((r) => r.activeCustomer?.orders.items ?? []);
}

/** Delivery instructions for the recipient go in the order's notes. */
export function setOrderNotes(orderNotes: string, options: QueryOptions) {
  return sdk.setOrderNotes({ input: { customFields: { orderNotes } } }, options);
}

gql`
  query giftComboProduct($slug: String!) {
    product(slug: $slug) {
      id
      name
      slug
      description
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
        stockLevel
      }
    }
  }
`;

gql`
  query recentCustomerOrders {
    activeCustomer {
      id
      orders(options: { take: 20, sort: { createdAt: DESC }, filter: { active: { eq: false } } }) {
        items {
          code
          state
          orderPlacedAt
          couponCodes
          shippingAddress {
            fullName
            city
          }
          lines {
            quantity
            productVariant {
              name
              product {
                slug
              }
            }
          }
        }
      }
    }
  }
`;

gql`
  mutation setOrderNotes($input: UpdateOrderInput!) {
    setOrderCustomFields(input: $input) {
      __typename
      ... on ErrorResult {
        errorCode
        message
      }
    }
  }
`;
