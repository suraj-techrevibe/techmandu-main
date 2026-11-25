import gql from 'graphql-tag';
import { sdk } from '../../graphqlWrapper';
import { listedProductFragment } from '../products/products';
import { CollectionListOptions } from '~/generated/graphql';

export function getCollections(
  request: Request,
  options?: CollectionListOptions,
) {
  return sdk
    .collections({ options }, { request })
    .then((result) => result.collections?.items);
}

gql`
  query collections($options: CollectionListOptions) {
    collections(options: $options) {
      items {
        id
        name
        slug
        parent {
          name
        }
        featuredAsset {
          id
          preview
        }
        children {
          name
          id
          slug
          customFields {
            showInNavBar
          }
          children {
            name
            id
            slug
            customFields {
            showInNavBar
          }
          }
        }
      }
    }
  }
`;

gql`
  query collection($slug: String, $id: ID) {
    collection(slug: $slug, id: $id) {
      id
      name
      slug
      breadcrumbs {
        id
        name
        slug
      }
      children {
        id
        name
        slug
        featuredAsset {
          id
          preview
        }
        children {
          slug
          children {
            slug
          }
        }
      }
    }
  }
`;
