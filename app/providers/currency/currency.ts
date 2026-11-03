import { QueryOptions, rawQuery } from '~/graphqlWrapper';

const SYNC_ACTIVE_ORDER_CURRENCY = /* GraphQL */ `
  mutation SyncActiveOrderCurrency {
    syncActiveOrderCurrency
  }
`;

/**
 * Re-prices the visitor's active order in their current currency
 * (see CurrencyPlugin on the Vendure server). Failures are non-fatal: the
 * order will be re-priced on the next cart mutation anyway.
 */
export async function syncActiveOrderCurrency(options: QueryOptions) {
  try {
    const res = await rawQuery<{ syncActiveOrderCurrency: boolean }>(
      SYNC_ACTIVE_ORDER_CURRENCY,
      undefined,
      options,
    );
    if (res.errors?.length) {
      console.error('syncActiveOrderCurrency failed', res.errors[0]);
      return false;
    }
    return res.data?.syncActiveOrderCurrency ?? false;
  } catch (e) {
    console.error('syncActiveOrderCurrency failed', e);
    return false;
  }
}
