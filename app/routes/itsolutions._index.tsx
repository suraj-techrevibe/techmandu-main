import type { MetaFunction } from 'react-router';
import { ITSolutionsPage } from '~/components/pagoda/marketing/it-solutions';
import { APP_META_TITLE } from '~/constants';

export const meta: MetaFunction = () => [
  { title: `IT Solutions - ${APP_META_TITLE}` },
  { name: 'description', content: 'UI/UX design, web development, digital marketing and ongoing support from the techmandu team.' },
];

export default function ITSolutionsRoute() {
  return <ITSolutionsPage />;
}
