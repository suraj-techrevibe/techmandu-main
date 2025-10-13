import { useLoaderData, useNavigation, useSubmit } from '@remix-run/react';
import { DataFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import OrderHistoryItem from '~/components/account/OrderHistoryItem';
import { getActiveCustomerOrderList } from '~/providers/customer/customer';
import { OrderListOptions, SortOrder } from '~/generated/graphql';
import { Pagination } from '~/components/Pagination';
import { ValidatedForm } from 'remix-validated-form';
import { withZod } from '@remix-validated-form/with-zod';
import {
  translatePaginationFrom,
  translatePaginationTo,
  paginationValidationSchema,
} from '~/utils/pagination';
import { useTranslation } from 'react-i18next';

const paginationLimitMinimumDefault = 10;
const allowedPaginationLimits = new Set<number>([
  paginationLimitMinimumDefault,
  20,
  30,
]);
const orderPaginationSchema = paginationValidationSchema(
  allowedPaginationLimits,
);

export async function loader({ request }: DataFunctionArgs) {
  const url = new URL(request.url);
  // Careful params are user controllable data - never blindly trust it!
  // Use the .default fallbacks in case that params are undefined i.e. `null`
  const limit = url.searchParams.get('limit') ?? paginationLimitMinimumDefault;
  const page = url.searchParams.get('page') ?? 1;

  // Validate, if we fail we redirect to default params
  // We could provide error information but under normal usage this shouldnt happen because
  // we also validate on client side, which means we should only land here if the user
  // opens a manually modified or no longer supported url
  const zodResult = orderPaginationSchema.safeParse({ limit, page });
  if (!zodResult.success) {
    url.search = '';
    return redirect(url.href);
  }

  // From here on data is safe - Construct the options for vendure
  const orderListOptions: OrderListOptions = {
    take: zodResult.data.limit,
    skip: (zodResult.data.page - 1) * zodResult.data.limit, // Page is one-base-indexed so we gotta decrement first
    sort: { createdAt: SortOrder.Desc },
    filter: { active: { eq: false } },
  };

  const res = await getActiveCustomerOrderList(orderListOptions, { request });
  if (!res.activeCustomer) {
    return redirect('/sign-in');
  }
  return json({
    orderList: res.activeCustomer.orders,
    appliedPaginationLimit: zodResult.data.limit,
    appliedPaginationPage: zodResult.data.page,
  });
}

export default function AccountHistory() {
  const { orderList, appliedPaginationLimit, appliedPaginationPage } =
    useLoaderData<typeof loader>();
  const submit = useSubmit();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const showingOrdersFrom = translatePaginationFrom(
    appliedPaginationPage,
    appliedPaginationLimit,
  );
  const showingOrdersTo = translatePaginationTo(
    appliedPaginationPage,
    appliedPaginationLimit,
    orderList.items.length,
  );

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Order History</h3>

      {/* Loading Overlay */}
      {navigation.state !== 'idle' && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )}

      {orderList.items.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg">
            {orderList.totalItems === 0
              ? t('order.historyEmpty')
              : t('order.historyEnd')}
          </div>
        </div>
      )}

      {orderList.items?.map((item) => (
        <OrderHistoryItem
          key={item.code}
          // @ts-ignore
          order={item}
          isInitiallyExpanded={true}
          className="mb-10"
        />
      ))}

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t">
        <span className="text-sm text-gray-600">
          Showing orders {showingOrdersFrom} to {showingOrdersTo} of{' '}
          {orderList.totalItems}
        </span>

        <ValidatedForm
          validator={withZod(paginationValidationSchema(allowedPaginationLimits))}
          method="get"
          onChange={(e) => submit(e.currentTarget, { preventScrollReset: true })}
          preventScrollReset
        >
          <Pagination
            appliedPaginationLimit={appliedPaginationLimit}
            allowedPaginationLimits={allowedPaginationLimits}
            totalItems={orderList.totalItems}
            appliedPaginationPage={appliedPaginationPage}
          />
        </ValidatedForm>
      </div>
    </div>
  );
}

