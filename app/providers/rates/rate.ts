import gql from "graphql-tag";
import { QueryOptions, sdk } from "~/graphqlWrapper";

export function getExchangeRate(options: QueryOptions) {
  return sdk.GetExchangeRates({}, options);
}

gql`
query GetExchangeRates {
    currencyExchangeRate {
    usd
    npr
    aud
  }
}
`