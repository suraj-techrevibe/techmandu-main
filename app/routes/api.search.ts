import { ActionFunctionArgs, data } from 'react-router';
import { search } from '~/providers/products/products';
import { isUnlisted } from '~/utils/lucky-draw';

const SUGGESTIONS = 5;

export async function loader() {
  return null;
}

export async function action({ request }: ActionFunctionArgs) {
  const body = await request.formData();
  const q = String(body.get('q'));
  if (!q || q.length < 1) return data({ data: [] }); 
  try {
    const res = await search(
      // A few extra, so hiding unlisted products still leaves five.
      { input: { term: q, take: SUGGESTIONS + 3, groupByProduct: true } },
      { request },
    );
    return data({
      data: (res?.search?.items ?? []).filter((item) => !isUnlisted(item)).slice(0, SUGGESTIONS),
    });
  } catch (err) {
    console.error(err);
    return data({ data: [] });
  }
}
