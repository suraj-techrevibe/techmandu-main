import { ActionFunctionArgs, LoaderFunctionArgs, data, redirect } from 'react-router';
import {
  CreateAddressInput,
  CreateCustomerInput,
  ErrorCode,
  ErrorResult,
  OrderDetailFragment,
} from '~/generated/graphql';
import {
  getAvailableCountries,
  transitionOrderToState,
} from '~/providers/checkout/checkout';
import {
  addItemToOrder,
  adjustOrderLine,
  getActiveOrder,
  removeOrderLine,
  setCustomerForOrder,
  setOrderBillingAddress,
  setOrderShippingAddress,
  setOrderShippingMethod,
  setPickUpDateTime,
} from '~/providers/orders/order';
import { getRequestSession } from '~/graphqlWrapper';
import { createCustomerAddress, updateCustomerAddress } from '~/providers/account/account';
import { getActiveCustomerAddresses } from '~/providers/customer/customer';
import { shippingFormDataIsValid } from '~/utils/validation';

export type CartLoaderData = Awaited<ReturnType<typeof loader>>;

/**
 * Vendure's default stock message ("Only 0 items were added to the order due
 * to insufficient stock") isn't shopper-friendly, so replace it.
 */
function toAddItemError(error: {
  errorCode: ErrorCode;
  message: string;
  quantityAvailable?: number;
}): ErrorResult {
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

// Actions that change the order lines. Vendure only allows these while the
// order is in the "AddingItems" state.
const CART_MODIFYING_ACTIONS = [
  'addItemToOrder',
  'addItemToOrderAndCheckout',
  'adjustItem',
  'removeItem',
];

/**
 * If checkout was left part-way (e.g. the order already moved to
 * "ArrangingPayment"), the order is locked and the cart can't be changed.
 * Move it back to "AddingItems" so the shopper can keep editing their cart.
 * Returns an error only if the order can't be moved back.
 */
async function ensureOrderIsModifiable(
  request: Request,
): Promise<ErrorResult | undefined> {
  const activeOrder = await getActiveOrder({ request });
  if (!activeOrder || activeOrder.state === 'AddingItems') {
    return undefined;
  }

  const notModifiableError: ErrorResult = {
    errorCode: ErrorCode.OrderStateTransitionError,
    message:
      "Your cart can't be changed right now because payment for this order is already in progress.",
  };
  try {
    const result = await transitionOrderToState('AddingItems', { request });
    return result.transitionOrderToState?.__typename === 'Order'
      ? undefined
      : notModifiableError;
  } catch (e) {
    return notModifiableError;
  }
}

/** Only the address fields, without the form's own (action, flags). */
function toAddressInput(f: CreateAddressInput): CreateAddressInput {
  return {
    city: f.city,
    company: f.company,
    countryCode: f.countryCode,
    customFields: f.customFields,
    fullName: f.fullName,
    phoneNumber: f.phoneNumber,
    postalCode: f.postalCode,
    province: f.province,
    streetLine1: f.streetLine1,
    streetLine2: f.streetLine2,
  };
}

/**
 * After a checkout address is set: remember it as the signed-in customer's
 * default (billing or delivery), so next time checkout fills it in.
 * Best effort: a failure here must not block checkout.
 */
async function rememberCheckoutAddress(
  request: Request,
  body: FormData,
  input: CreateAddressInput,
  kind: 'billing' | 'shipping',
) {
  const flag = kind === 'billing' ? 'defaultBillingAddress' : 'defaultShippingAddress';
  try {
    const existingId = body.get('defaultAddressId');
    if (typeof existingId === 'string' && existingId) {
      await updateCustomerAddress({ id: existingId, [flag]: true }, { request });
      return;
    }
    if (body.get('saveAsDefault') !== '1') return;
    const { activeCustomer } = await getActiveCustomerAddresses({ request });
    if (!activeCustomer) return;
    const saved = activeCustomer.addresses ?? [];
    const match = saved.find(
      (a) =>
        a.streetLine1 === input.streetLine1 &&
        (a.city ?? '') === (input.city ?? '') &&
        (a.fullName ?? '') === (input.fullName ?? '') &&
        (a.phoneNumber ?? '') === (input.phoneNumber ?? ''),
    );
    // The first address also becomes the default for the other kind.
    const alsoOther = !saved.some((a) => (kind === 'billing' ? a.defaultShippingAddress : a.defaultBillingAddress));
    const flags = {
      [flag]: true,
      ...(alsoOther ? { [kind === 'billing' ? 'defaultShippingAddress' : 'defaultBillingAddress']: true } : {}),
    };
    if (match) await updateCustomerAddress({ id: match.id, ...flags }, { request });
    else await createCustomerAddress({ ...input, ...flags }, { request });
  } catch {
    // Saving to the address book is a convenience only.
  }
}

/** A redirect that also commits the session (and so the Vendure token). */
async function redirectWithSession(request: Request, to: string) {
  const { session, sessionStorage } = await getRequestSession(request);
  return redirect(to, { headers: { 'Set-Cookie': await sessionStorage.commitSession(session) } });
}

export async function loader({ request }: LoaderFunctionArgs) {
  return {
    activeOrder: await getActiveOrder({ request }),
  };
}

export async function action({ request, params }: ActionFunctionArgs) {
  const body = await request.formData();
  const formAction = body.get('action');
  let addedProductInfo: any = undefined;
  let activeOrder: OrderDetailFragment | undefined = undefined;
  let error: ErrorResult | undefined = undefined;

  if (
    typeof formAction === 'string' &&
    CART_MODIFYING_ACTIONS.includes(formAction)
  ) {
    error = await ensureOrderIsModifiable(request);
  }

  // If the order couldn't be made modifiable, skip the cart change entirely
  // (falls through to `default`) and respond with the error.
  switch (error ? null : formAction) {
    case 'setCheckoutShipping':
      if (shippingFormDataIsValid(body)) {
        const shippingFormData = Object.fromEntries<any>(
          body.entries(),
        ) as CreateAddressInput;
        const result = await setOrderShippingAddress(
          toAddressInput(shippingFormData),
          { request },
        );
        if (result.setOrderShippingAddress.__typename === 'Order') {
          activeOrder = result.setOrderShippingAddress;
          await rememberCheckoutAddress(request, body, toAddressInput(shippingFormData), 'shipping');
        } else {
          error = result.setOrderShippingAddress;
        }
      }
      break;
    case 'setOrderBillingAddress':
      if (shippingFormDataIsValid(body)) {
        const billingFormData = Object.fromEntries<any>(
          body.entries(),
        ) as CreateAddressInput;
        const result = await setOrderBillingAddress(
          toAddressInput(billingFormData),
          { request },
        );
        if (result.setOrderBillingAddress.__typename === 'Order') {
          activeOrder = result.setOrderBillingAddress;
          await rememberCheckoutAddress(request, body, toAddressInput(billingFormData), 'billing');
        } else {
          error = result.setOrderBillingAddress;
        }
      }
      break;
    case 'setOrderCustomer': {
      const customerData = Object.fromEntries<any>(
        body.entries(),
      ) as CreateCustomerInput;
      const result = await setCustomerForOrder(
        {
          emailAddress: customerData.emailAddress,
          firstName: customerData.firstName,
          lastName: customerData.lastName,
        },
        { request },
      );
      if (result.setCustomerForOrder.__typename === 'Order') {
        activeOrder = result.setCustomerForOrder;
      } else {
        error = result.setCustomerForOrder;
      }
      break;
    }
    case 'setShippingMethod': {
      const shippingMethodId = body.get('shippingMethodId');
      if (typeof shippingMethodId === 'string') {
        const result = await setOrderShippingMethod(shippingMethodId, {
          request,
        });
        if (result.setOrderShippingMethod.__typename === 'Order') {
          activeOrder = result.setOrderShippingMethod;
        } else {
          error = result.setOrderShippingMethod;
        }
      }
      break;
    }
    case 'removeItem': {
      const lineId = body.get('lineId');
      const result = await removeOrderLine(lineId?.toString() ?? '', {
        request,
      });
      if (result.removeOrderLine.__typename === 'Order') {
        activeOrder = result.removeOrderLine;
      } else {
        error = result.removeOrderLine;
      }
      break;
    }
    case 'adjustItem': {
      const lineId = body.get('lineId');
      const quantity = body.get('quantity');
      if (lineId && quantity != null) {
        const result = await adjustOrderLine(lineId?.toString(), +quantity, {
          request,
        });
        if (result.adjustOrderLine.__typename === 'Order') {
          activeOrder = result.adjustOrderLine;
        } else {
          error = result.adjustOrderLine;
        }
      }
      break;
    }
    case 'addItemToOrder': {
      const variantId = body.get('variantId')?.toString();
      const quantity = Number(body.get('quantity')?.toString() ?? 1);

      if (!variantId || !(quantity > 0)) {
        throw new Error(
          `Invalid input: variantId ${variantId}, quantity ${quantity}`,
        );
      }
      const result = await addItemToOrder(variantId, quantity, {
        request,
      });

      if (result.addItemToOrder.__typename === 'Order') {
        activeOrder = result.addItemToOrder;

        const addedLine = activeOrder.lines.find(
          (line) => line.productVariant.id === variantId,
        );

        if (addedLine) {
          addedProductInfo = {
            name: addedLine.productVariant.name,
            image: addedLine.featuredAsset?.preview || '',
            quantity: addedLine.quantity,
          };
        }
      } else {
        error = toAddItemError(result.addItemToOrder);
      }
      break;
    }
    case 'addItemToOrderAndCheckout': {
      const variantId = body.get('variantId')?.toString();
      const quantity = Number(body.get('quantity') ?? 1) || 1;
      if (!variantId || !(quantity > 0)) {
        throw new Error(
          `Invalid input: variantId ${variantId}, quantity ${quantity}`,
        );
      }
      // Buy now sets the quantity rather than adding to it, so an item
      // already in the cart isn't doubled.
      const current = await getActiveOrder({ request });
      const existing = current?.lines.find((l) => l.productVariant.id === variantId);
      const result = existing
        ? (await adjustOrderLine(existing.id, quantity, { request })).adjustOrderLine
        : (await addItemToOrder(variantId, quantity, { request })).addItemToOrder;
      if (result.__typename !== 'Order') {
        error = toAddItemError(result as Parameters<typeof toAddItemError>[0]);
        break;
      }
      // "Buy only this": the shopper agreed to drop the other items. Done
      // after the item is in, so a stock error never empties the cart.
      if (body.get('only') === '1') {
        for (const l of result.lines) {
          if (l.productVariant.id !== variantId) await removeOrderLine(l.id, { request });
        }
      }
      // Keep the session cookie: for a new visitor it holds the cart this
      // just created, and without it checkout finds no cart.
      return redirectWithSession(request, '/checkout');
    }
    case 'addPaymentToOrder': {
    }
    case 'setShippingMethodAndCheckout': {
      const shippingMethodId = body.get('shippingMethodId');
      if (typeof shippingMethodId === 'string') {
        const shippingMethodResult = await setOrderShippingMethod(
          shippingMethodId,
          {
            request,
          },
        );
        if (
          shippingMethodResult.setOrderShippingMethod.__typename === 'Order'
        ) {
          activeOrder = shippingMethodResult.setOrderShippingMethod;
        } else {
          error = shippingMethodResult.setOrderShippingMethod;
          break;
        }
      }
      const pickUpDateTime = body.get('pickUpDateTime');
      if (pickUpDateTime) {
        setPickUpDateTime(String(pickUpDateTime), { request });
      }

      const { availableCountries } = await getAvailableCountries({ request });
      if (availableCountries?.length === 0) {
        error = {
          errorCode: ErrorCode.UnknownError,
          message: 'No countries available',
        };
        break;
      }
      const shippingAddressResult = await setOrderShippingAddress(
        {
          city: 'default',
          company: 'default',
          countryCode: availableCountries[0].code,
          fullName: 'default',
          phoneNumber: 'default',
          postalCode: 'default',
          province: 'default',
          streetLine1: 'default',
          streetLine2: 'default',
        },
        { request },
      );

      if (
        shippingAddressResult.setOrderShippingAddress.__typename === 'Order'
      ) {
        activeOrder = shippingAddressResult.setOrderShippingAddress;
        return redirectWithSession(request, '/checkout/payment');
      } else {
        error = shippingAddressResult.setOrderShippingAddress;
      }
      break;
    }

    default:
    // Don't do anything
  }
  let headers: ResponseInit['headers'] = {};
  // Includes the Vendure token if this action just started a guest session.
  const { session, sessionStorage } = await getRequestSession(request);
  if (error) {
    session.flash('activeOrderError', error);
  }
  headers = {
    'Set-Cookie': await sessionStorage.commitSession(session),
  };

  // Prepare product info for toast if addItemToOrder was successful

  return data(
    {
      activeOrder: activeOrder || (await getActiveOrder({ request })),
      errorMessage: error?.message,
      formAction: typeof formAction === 'string' ? formAction : undefined,
      addedProductInfo,
      success:
        formAction === 'addItemToOrder' && !!activeOrder && !error?.message,
      toastTriggered: Date.now(), // Unique ID for each action result
    },
    {
      headers,
    },
  );
}
