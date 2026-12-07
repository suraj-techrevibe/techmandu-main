import type { MetaFunction } from 'react-router';
import { CategoryDirectory } from '~/components/pagoda/category-directory';
import { APP_META_TITLE } from '~/constants';

export const meta: MetaFunction = () => [
  { title: `All categories - ${APP_META_TITLE}` },
  { name: 'description', content: 'Browse every category at TechMandu: phones, laptops, accessories and more.' },
];

export default function CategoriesPage() {
  return <CategoryDirectory />;
}
