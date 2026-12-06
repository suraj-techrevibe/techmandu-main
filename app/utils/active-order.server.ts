import { redirect } from 'react-router';
import { ErrorCode, ErrorResult, OrderDetailFragment } from '~/generated/graphql';
import { getRequestSession } from '~/graphqlWrapper';
import { transitionOrderToState } from '~/providers/checkout/checkout';
import { addItemToOrder, adjustOrderLine, getActiveOrder, removeOrderLine } from '~/providers/orders/order';

/**
 * Vendure's default stock message ("Only 0 items were added to the order due
 * to insufficient stock") isn't shopper-friendly, so replace it.
 */
export function toAddItemError(error: { errorCode: ErrorCode; message: string; quantityAvailable?: number }): ErrorResult {
  if (error.errorCode !== ErrorCode.InsufficientStockError) {
    return { errorCode: error.errorCode, message: error.message };
  }
  return {
    errorCode: error.errorCode,
    message: error.quantityAvailable
      ? `Only ${error.quantityAvailable} of this product could be added to your cart due to limited stock.`
      : 'Sorry, this product is out of stock and cannot be added to your cart.',
  };
}

/**
 * If checkout was left part-way (e.g. the order already moved to
 * "ArrangingPayment"), the order is locked and the cart can't be changed.
 * Move it back to "AddingItems" so the shopper can keep editing their cart.
 * Returns an error only if the order can't be moved back.
 */
export async function ensureOrderIsModifiable(request: Request): Promise<ErrorResult | undefined> {
  const activeOrder = await getActiveOrder({ request });
  if (!activeOrder || activeOrder.state === 'AddingItems') {
    return undefined;
  }

  const notModifiableError: ErrorResult = {
    errorCode: ErrorCode.OrderStateTransitionError,
    message: "Your cart can't be changed right now because payment for this order is already in progress.",
  };
  try {
    const result = await transitionOrderToState('AddingItems', { request });
    return result.transitionOrderToState?.__typename === 'Order' ? undefined : notModifiableError;
  } catch (e) {
    return notModifiableError;
  }
}

/**
 * Buy now: sets the variant's quantity rather than adding to it, so an item
 * already in the cart isn't doubled. With `only`, every other line is then
 * removed; that happens after the item is in, so a stock error never empties
 * the cart.
 */
export async function setCartLine(
  request: Request,
  variantId: string,
  quantity: number,
  only: boolean,
): Promise<{ order: OrderDetailFragment; error?: undefined } | { order?: undefined; error: ErrorResult }> {
  const current = await getActiveOrder({ request });
  const existing = current?.lines.find((l) => l.productVariant.id === variantId);
  const result = existing
    ? (await adjustOrderLine(existing.id, quantity, { request })).adjustOrderLine
    : (await addItemToOrder(variantId, quantity, { request })).addItemToOrder;
  if (result.__typename !== 'Order') {
    return { error: toAddItemError(result as Parameters<typeof toAddItemError>[0]) };
  }
  let order = result as OrderDetailFragment;
  if (only) {
    for (const l of order.lines) {
      if (l.productVariant.id === variantId) continue;
      const removed = (await removeOrderLine(l.id, { request })).removeOrderLine;
      if (removed.__typename === 'Order') order = removed as OrderDetailFragment;
    }
  }
  return { order };
}

/** A redirect that also commits the session (and so the Vendure token). */
export async function redirectWithSession(request: Request, to: string) {
  const { session, sessionStorage } = await getRequestSession(request);
  return redirect(to, { headers: { 'Set-Cookie': await sessionStorage.commitSession(session) } });
}
