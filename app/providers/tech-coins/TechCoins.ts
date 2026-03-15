import gql from 'graphql-tag';
import { QueryOptions, sdk } from '~/graphqlWrapper';

export async function getTechcoinTrasnsactions(
  customerId: string,
  options: QueryOptions,
) {
  return sdk
    .TechcoinTrasnsactions({ customerId }, options)
    .then((res) => res.techcoinTrasnsactions)
    .catch(() => ({}));
}

gql`
  query TechcoinTrasnsactions($customerId: ID!) {
    techcoinTrasnsactions(customerId: $customerId) {
      id
      description
      points
      loyaltyPointsType
      type
      order {
        createdAt
        updatedAt
      }
    }
  }
`;
