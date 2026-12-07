import { ActionFunctionArgs, data, redirect } from 'react-router';
import { CreateAddressInput, OrderDetailFragment } from '~/generated/graphql';
import { getRequestSession } from '~/graphqlWrapper';
import { getEligibleShippingMethods, transitionOrderToState } from '~/providers/checkout/checkout';
import { getActiveCustomer } from '~/providers/customer/customer';
import { setOrderNotes } from '~/providers/lucky-draw/lucky-draw';
import {
  applyCouponCode,
  getActiveOrder,
  getDeliveryAreas,
  getOrderByCode,
  removeCouponCode,
  removeOrderLine,
  setOrderBillingAddress,
  setOrderShippingAddress,
  setOrderShippingMethod,
} from '~/providers/orders/order';
import { ensureOrderIsModifiable, redirectWithSession, setCartLine } from '~/utils/active-order.server';
import {
  composeStreetLine2,
  GIFT_MESSAGES,
  GIFT_SIGN_IN_URL,
  giftComboLines,
  giftOrderProblem,
  hasGiftVoucher,
  isGiftComboSlug,
  isGiftVoucher,
  LUCKY_DRAW_PATH,
  LUCKY_DRAW_VOUCHER,
  voucherErrorMessage,
  type GiftOrderProblem,
} from '~/utils/lucky-draw';
import { getGiftCombos } from '~/utils/lucky-draw.server';
import { GiftDetailsSchema } from '~/utils/validation';

export type LuckyDrawIntent = 'checkVoucher' | 'redeem' | 'setGiftDetails' | 'placeGiftOrder' | 'removeGift';

export type LuckyDrawResponse = {
  intent: LuckyDrawIntent;
  ok: boolean;
  /** Where to show the message: the voucher field, the combo choice, or the form. */
  field?: 'voucher' | 'combo' | 'form';
  message?: string;
};

/** Nothing to show on GET: this route only takes actions. */
export async function loader() {
  return redirect(LUCKY_DRAW_PATH);
}

/** Answers with the session committed: a guest's first request starts one. */
async function respond(request: Request, body: LuckyDrawResponse) {
  const { session, sessionStorage } = await getRequestSession(request);
  return data(body, { headers: { 'Set-Cookie': await sessionStorage.commitSession(session) } });
}

const PROBLEM_MESSAGES: Record<GiftOrderProblem, string> = {
  'no-combo': 'This voucher is only for the Dhyantada Sydney gift.',
  'signed-out': GIFT_MESSAGES.signIn,
  'not-winner': GIFT_MESSAGES.notWinner,
  'not-only-combo': 'Your gift order can only hold your one gift combo.',
};

/** Removes TEKYSYD (however it was typed) from the active order. */
async function removeGiftVoucher(request: Request, order: OrderDetailFragment | null | undefined) {
  for (const code of order?.couponCodes ?? []) {
    if (isGiftVoucher(code)) await removeCouponCode(code, { request }).catch(() => undefined);
  }
}

/**
 * Applies TEKYSYD, checked by Vendure: it exists, is active and has uses
 * left. Vendure skips that check for a code the order already holds, so the
 * code is taken off and applied again to check it now.
 * Returns the message to show, or undefined when the voucher is valid.
 */
async function applyGiftVoucher(request: Request): Promise<string | undefined> {
  const order = await getActiveOrder({ request });
  if (hasGiftVoucher(order)) await removeGiftVoucher(request, order);
  const result = (await applyCouponCode(LUCKY_DRAW_VOUCHER, { request })).applyCouponCode;
  // The ApplyCoupon query doesn't select __typename: an error is what has an errorCode.
  return 'errorCode' in result && result.errorCode ? voucherErrorMessage(result.errorCode) : undefined;
}

function readVoucher(body: FormData): string | undefined {
  const code = String(body.get('voucher') ?? '').trim();
  if (!code) return GIFT_MESSAGES.emptyCode;
  // Checked here too: Vendure would accept any other valid coupon code.
  if (!isGiftVoucher(code)) return GIFT_MESSAGES.invalid;
  return undefined;
}

export async function action({ request }: ActionFunctionArgs) {
  const body = await request.formData();
  const intent = String(body.get('intent')) as LuckyDrawIntent;
  switch (intent) {
    case 'checkVoucher':
      return checkVoucher(request, body);
    case 'redeem':
      return redeem(request, body);
    case 'setGiftDetails':
      return setGiftDetails(request, body);
    case 'placeGiftOrder':
      return placeGiftOrder(request);
    case 'removeGift':
      return removeGift(request, body);
    default:
      return data({ intent, ok: false, message: 'Unknown action.' } satisfies LuckyDrawResponse, { status: 400 });
  }
}

/**
 * Step 1 on the campaign page: is the voucher valid, active and unused?
 * Only a check: unless the order is already the gift order, the voucher is
 * taken off again, so a normal cart is left as it was.
 */
async function checkVoucher(request: Request, body: FormData) {
  const reply = (ok: boolean, message?: string) => respond(request, { intent: 'checkVoucher', ok, field: 'voucher', message });
  const invalid = readVoucher(body);
  if (invalid) return reply(false, invalid);

  const locked = await ensureOrderIsModifiable(request);
  if (locked) return reply(false, locked.message);

  const message = await applyGiftVoucher(request);
  if (message) return reply(false, message);

  const order = await getActiveOrder({ request });
  if (giftComboLines(order).length === 0) await removeGiftVoucher(request, order);
  return reply(true);
}

/**
 * Redeem: one action on the server. Checks the voucher again, empties the
 * cart down to the chosen combo (quantity 1: the promotion makes every combo
 * line free), and sends the winner to checkout.
 */
async function redeem(request: Request, body: FormData) {
  const reply = (field: LuckyDrawResponse['field'], message: string) =>
    respond(request, { intent: 'redeem', ok: false, field, message });

  const invalid = readVoucher(body);
  if (invalid) return reply('voucher', invalid);
  const slug = String(body.get('combo') ?? '');
  if (!isGiftComboSlug(slug)) return reply('combo', GIFT_MESSAGES.chooseCombo);

  const { activeCustomer } = await getActiveCustomer({ request });
  if (!activeCustomer) {
    // The discount only applies to the winner's account. Check the voucher
    // first (so a used one says so now), then sign in and come back with
    // the choice kept.
    const locked = await ensureOrderIsModifiable(request);
    if (locked) return reply('form', locked.message);
    const message = await applyGiftVoucher(request);
    const order = await getActiveOrder({ request });
    if (giftComboLines(order).length === 0) await removeGiftVoucher(request, order);
    if (message) return reply('voucher', message);
    const back = `${LUCKY_DRAW_PATH}?combo=${encodeURIComponent(slug)}&voucher=${LUCKY_DRAW_VOUCHER}`;
    return redirectWithSession(request, `/sign-in?redirectTo=${encodeURIComponent(back)}`);
  }

  const combo = (await getGiftCombos(request)).find((c) => c.slug === slug);
  if (!combo) return reply('combo', 'This combo is not available right now. Please choose another one.');
  if (!combo.available) return reply('combo', 'This combo is out of stock right now. Please choose another one.');

  const locked = await ensureOrderIsModifiable(request);
  if (locked) return reply('form', locked.message);

  // Voucher first: if it's not valid, the cart is left alone.
  const message = await applyGiftVoucher(request);
  if (message) return reply('voucher', message);

  const result = await setCartLine(request, combo.variantId, 1, true);
  if (result.error) {
    await removeGiftVoucher(request, await getActiveOrder({ request }));
    return reply('combo', result.error.message);
  }

  if (giftOrderProblem(result.order, true) === 'not-winner') {
    // Not the winner: put the cart back so it can't go on as a paid order.
    for (const line of giftComboLines(result.order)) await removeOrderLine(line.id, { request });
    await removeGiftVoucher(request, await getActiveOrder({ request }));
    return reply('form', GIFT_MESSAGES.notWinner);
  }

  return redirectWithSession(request, '/checkout');
}

/**
 * Gift checkout, details step. The recipient in Nepal is the shipping
 * address, in the same format as normal checkout. The winner (contact and
 * billing) is the billing name and phone; billing must be in Nepal (the only
 * enabled country), so it uses the recipient's location.
 */
async function setGiftDetails(request: Request, body: FormData) {
  const reply = (ok: boolean, message?: string) => respond(request, { intent: 'setGiftDetails', ok, field: 'form', message });

  const { activeCustomer } = await getActiveCustomer({ request });
  const order = await getActiveOrder({ request });
  const problem = giftOrderProblem(order, !!activeCustomer);
  if (!order || !hasGiftVoucher(order)) return reply(false, 'We couldn’t find your gift order. Please start again from the gift page.');
  if (problem) return reply(false, PROBLEM_MESSAGES[problem]);

  const parsed = GiftDetailsSchema.safeParse(Object.fromEntries(body));
  if (!parsed.success) return reply(false, parsed.error.issues[0]?.message ?? 'Please check the details.');
  const d = parsed.data;

  // The area must belong to the chosen city and province: NCM quotes delivery from it.
  const areas = await getDeliveryAreas().catch(() => []);
  const known = areas
    .find((p) => p.name === d.province)
    ?.cities.find((c) => c.name === d.city)
    ?.areas.some((a) => a.id === d.area);
  if (!known) return reply(false, 'Please choose the province, district or city, and area again.');

  const locked = await ensureOrderIsModifiable(request);
  if (locked) return reply(false, locked.message);

  const location: Pick<CreateAddressInput, 'countryCode' | 'province' | 'city' | 'streetLine1' | 'streetLine2'> = {
    countryCode: 'NP',
    province: d.province,
    city: d.city,
    streetLine1: d.area,
    streetLine2: composeStreetLine2({ ward: d.ward, tole: d.tole, landmark: d.landmark }),
  };

  const shipping = await setOrderShippingAddress(
    { ...location, fullName: d.recipientName, phoneNumber: d.recipientPhone },
    { request },
  );
  if (shipping.setOrderShippingAddress.__typename !== 'Order') {
    return reply(false, 'message' in shipping.setOrderShippingAddress ? shipping.setOrderShippingAddress.message : undefined);
  }
  const billing = await setOrderBillingAddress(
    { ...location, fullName: d.winnerName, phoneNumber: d.winnerPhone || undefined },
    { request },
  );
  if (billing.setOrderBillingAddress.__typename !== 'Order') {
    return reply(false, 'message' in billing.setOrderBillingAddress ? billing.setOrderBillingAddress.message : undefined);
  }
  const notes = await setOrderNotes(d.instructions ?? '', { request }).catch(() => null);
  if (!notes || notes.setOrderCustomFields.__typename !== 'Order') {
    return reply(false, 'We couldn’t save the delivery instructions. Please try again.');
  }

  // NCM is the only delivery method: choose it, so the next step only confirms.
  const { eligibleShippingMethods } = await getEligibleShippingMethods({ request });
  const current = shipping.setOrderShippingAddress.shippingLines[0]?.shippingMethod.id;
  const stillEligible = eligibleShippingMethods.some((m) => m.id === current);
  if (eligibleShippingMethods.length === 1 && !stillEligible) {
    await setOrderShippingMethod(eligibleShippingMethods[0].id, { request });
  }
  return reply(true);
}

/**
 * Places the gift: the total is 0, so there is no payment to add. Vendure
 * lets a fully covered order go straight to PaymentSettled.
 */
async function placeGiftOrder(request: Request) {
  const reply = (message: string) => respond(request, { intent: 'placeGiftOrder', ok: false, field: 'form', message });

  const { activeCustomer } = await getActiveCustomer({ request });
  if (!activeCustomer) return redirectWithSession(request, GIFT_SIGN_IN_URL);

  const locked = await ensureOrderIsModifiable(request);
  if (locked) return reply(locked.message);

  let order = await getActiveOrder({ request });
  if (!order || !hasGiftVoucher(order)) return reply('We couldn’t find your gift order. Please start again from the gift page.');
  const problem = giftOrderProblem(order, true);
  if (problem) return reply(PROBLEM_MESSAGES[problem]);

  // Check the voucher one last time, right before the order is placed.
  const voucherMessage = await applyGiftVoucher(request);
  if (voucherMessage) {
    // Without the voucher the combo would be a paid order: take it out.
    const after = await getActiveOrder({ request });
    for (const line of giftComboLines(after)) await removeOrderLine(line.id, { request });
    const key = voucherMessage === GIFT_MESSAGES.redeemed ? 'redeemed' : voucherMessage === GIFT_MESSAGES.inactive ? 'inactive' : 'invalid';
    return redirectWithSession(request, `${LUCKY_DRAW_PATH}?voucherError=${key}`);
  }

  order = await getActiveOrder({ request });
  if (!order || giftOrderProblem(order, true)) return reply(GIFT_MESSAGES.notWinner);
  if (!order.shippingAddress?.streetLine1 || !order.billingAddress?.streetLine1) {
    return reply('Please add the winner and recipient details first.');
  }
  if (!order.shippingLines.length) return reply('Please choose the delivery method first.');
  if (order.totalWithTax !== 0) {
    return reply('Your gift order still shows an amount to pay, so it can’t be placed. Please contact us.');
  }

  const code = order.code;
  try {
    const arranging = (await transitionOrderToState('ArrangingPayment', { request })).transitionOrderToState;
    if (arranging?.__typename !== 'Order') throw new Error(arranging?.message ?? 'Could not prepare the order.');
    const settled = (await transitionOrderToState('PaymentSettled', { request })).transitionOrderToState;
    if (settled?.__typename !== 'Order') throw new Error(settled?.message ?? 'Could not place the order.');
    return redirectWithSession(request, `/checkout/confirmation/${code}`);
  } catch (e) {
    // A repeated click may have placed it already: then just show it.
    const placed = await getOrderByCode(code, { request }).catch(() => null);
    if (placed && !placed.active) return redirectWithSession(request, `/checkout/confirmation/${code}`);
    await transitionOrderToState('AddingItems', { request }).catch(() => undefined);
    console.error('Gift order could not be placed', code, e);
    return reply('We couldn’t place your gift order. Please try again, or contact us if it keeps happening.');
  }
}

/** Takes the voucher (and with `all`, the combos too) out of the cart. */
async function removeGift(request: Request, body: FormData) {
  const locked = await ensureOrderIsModifiable(request);
  if (locked) return respond(request, { intent: 'removeGift', ok: false, field: 'form', message: locked.message });
  const order = await getActiveOrder({ request });
  if (body.get('scope') === 'all') {
    for (const line of giftComboLines(order)) await removeOrderLine(line.id, { request });
  }
  await removeGiftVoucher(request, await getActiveOrder({ request }));
  return respond(request, { intent: 'removeGift', ok: true });
}
