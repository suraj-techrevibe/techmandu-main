import { data } from 'react-router';
import NotFoundPage from '~/components/NotFoundPage';

/** Unknown URLs render the not-found page with a real 404 status. */
export function loader() {
  return data(null, { status: 404 });
}

export default NotFoundPage;
