import gql from 'graphql-tag';
import { QueryOptions, sdk } from '~/graphqlWrapper';

export function activeChannel(options: QueryOptions) {
  return sdk
    .activeChannel(undefined, options)
    .then(({ activeChannel }) => activeChannel);
}

export function getBanner(options: QueryOptions) {
  return sdk.getBanner(undefined, options).then(({ heroSectionBanners }) => heroSectionBanners);
}

export function subscribeToNewsLetter(
  input: { email: string },
  options: QueryOptions
) {
  return sdk
    .Newsletter({ input }, options)
    .then(({ subscribeToNewsletter }) => subscribeToNewsletter);
}

gql`
  query activeChannel {
    activeChannel {
      id
      currencyCode
    }
  }
`;

gql`
  query getBanner {
    heroSectionBanners {
    id
    title
    description
    ctaLink
    ctaText
    image {
      mimeType
      preview
      source
    }
  }
  }
`
gql`
  mutation Newsletter($input: SubscribeToNewsletterInput!) {
    subscribeToNewsletter(input: $input) {
      created
      success
      __typename
    }
  }
`;