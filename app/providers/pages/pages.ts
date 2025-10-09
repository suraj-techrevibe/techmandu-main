import gql from 'graphql-tag';
import { sdk } from '~/graphqlWrapper';

export function getStaticPages() {
    return sdk.getStaticPages().then(({ pages }) => pages);
}

gql`
query getStaticPages {
     pages {
    items {
      id
      title
      slug
   }
  }
}
`