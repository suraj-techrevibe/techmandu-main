import type { MetaFunction } from 'react-router';
import { BusinessPage } from '~/components/pagoda/marketing/business';
import { APP_META_TITLE } from '~/constants';

export const meta: MetaFunction = () => [
  { title: `TechMandu for Business - ${APP_META_TITLE}` },
  { name: 'description', content: 'Free business accounts with automatic 5% savings on thousands of business essentials.' },
];

export default function TechmanduForBusiness() {
  return <BusinessPage />;
}
