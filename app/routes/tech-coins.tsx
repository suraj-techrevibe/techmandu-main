import { data, useLoaderData, type LoaderFunctionArgs, type MetaFunction } from 'react-router';
import { APP_META_TITLE } from '~/constants';
import { TechCoinsPage } from '~/components/pagoda/marketing/tech-coins';
import type { TechcoinTrasnsactionsQuery } from '~/generated/graphql';
import { getActiveCustomer } from '~/providers/customer/customer';
import { getTechcoinTrasnsactions } from '~/providers/tech-coins/TechCoins';

export const meta: MetaFunction = () => [
  { title: `Tech Coins - ${APP_META_TITLE}` },
  { name: 'description', content: 'Earn Tech Coins on every purchase and spend them on free shipping and discounts.' },
];

export async function loader({ request }: LoaderFunctionArgs) {
  const activeCustomer = await getActiveCustomer({ request });
  if (activeCustomer.activeCustomer?.id) {
    const techcoinTrasnsactions = await getTechcoinTrasnsactions(activeCustomer.activeCustomer?.id, { request });
    return data({
      activeCustomer: activeCustomer.activeCustomer,
      techcoinTrasnsactions: techcoinTrasnsactions,
    });
  }
  return data({
    activeCustomer: null,
    techcoinTrasnsactions: [],
  });
}

export default function TechCoinsRoute() {
  const { activeCustomer, techcoinTrasnsactions } = useLoaderData<typeof loader>();
  // The provider resolves to `{}` when the query fails, so guard for a real list.
  const transactions = Array.isArray(techcoinTrasnsactions)
    ? (techcoinTrasnsactions as TechcoinTrasnsactionsQuery['techcoinTrasnsactions'])
    : [];
  return (
    <TechCoinsPage
      signedIn={!!activeCustomer?.id}
      balance={activeCustomer?.availableLoyaltyPoints ?? 0}
      transactions={transactions}
    />
  );
}
