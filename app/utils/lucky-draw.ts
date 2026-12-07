/**
 * Dhyantada Sydney lucky draw: one winner redeems voucher TEKYSYD for one of
 * three gift combos, delivered free to someone in Nepal.
 *
 * There is no custom backend. The combos are normal products, TEKYSYD is a
 * normal Vendure promotion (100% off the combos plus free delivery, usage
 * limit 1, only for the "Dhyantada Sydney winner" customer group), and the
 * gift is placed as a normal order with a 0 total. The order code is the
 * redemption reference.
 */

export const LUCKY_DRAW_PATH = '/lucky-draw/dhyantada-sydney';
export const LUCKY_DRAW_VOUCHER = 'TEKYSYD';

/** The three combos, in display order. Admins edit them; the slugs stay. */
export const GIFT_COMBO_SLUGS = ['dhyantada-combo-1', 'dhyantada-combo-2', 'dhyantada-combo-3'] as const;

/**
 * Facet value "visibility:unlisted" (same id on staging and production). The
 * facet is private, so the shop API can't look it up by code, but search
 * results still carry its id in `facetValueIds`.
 */
export const UNLISTED_FACET_VALUE_IDS = ['90'];

/** Where the gift checkout sends a signed-out winner. */
export const GIFT_SIGN_IN_URL = `/sign-in?redirectTo=${LUCKY_DRAW_PATH}`;

/**
 * Show the campaign in the homepage's big hero tile, in place of the lead
 * product. Set to false once the gift has been redeemed.
 */
export const LUCKY_DRAW_ON_HOME = true;

export const GIFT_MESSAGES = {
  signIn: 'Sign in with the account we set up for you as the winner.',
  emptyCode: 'Please enter your voucher code.',
  invalid: 'This voucher code is not valid.',
  redeemed: 'This voucher has already been redeemed.',
  inactive: 'This voucher is no longer active.',
  notWinner: "This voucher is linked to the winner's account.",
  chooseCombo: 'Please choose one of the gift combos.',
} as const;

/** A combo card on the campaign page. */
export type GiftCombo = {
  slug: string;
  name: string;
  /** Admin-written HTML: what's inside the combo. */
  description: string;
  image?: string;
  variantId: string;
  available: boolean;
  /** The indicative value, in AUD when the store has an AUD rate, e.g. "A$200". */
  value: string;
};

export function isGiftComboSlug(slug: string | null | undefined) {
  return !!slug && (GIFT_COMBO_SLUGS as readonly string[]).includes(slug);
}

/**
 * Products that must not show up in normal browsing: the gift combos, and
 * anything carrying the private "unlisted" facet value.
 */
export function isUnlisted(item: { slug?: string | null; facetValueIds?: readonly string[] | null }) {
  return isGiftComboSlug(item.slug) || (item.facetValueIds ?? []).some((id) => UNLISTED_FACET_VALUE_IDS.includes(id));
}

export function isGiftVoucher(code: string | null | undefined) {
  return (code ?? '').trim().toUpperCase() === LUCKY_DRAW_VOUCHER;
}

/** Vendure's coupon error codes, worded as the client asked. */
export function voucherErrorMessage(errorCode: string | null | undefined) {
  switch (errorCode) {
    case 'COUPON_CODE_LIMIT_ERROR':
      return GIFT_MESSAGES.redeemed;
    case 'COUPON_CODE_EXPIRED_ERROR':
      return GIFT_MESSAGES.inactive;
    case 'COUPON_CODE_INVALID_ERROR':
    default:
      return GIFT_MESSAGES.invalid;
  }
}

type GiftOrderLike = {
  couponCodes?: readonly string[] | null;
  discounts?: readonly unknown[] | null;
  lines?: readonly { quantity: number; productVariant: { product: { slug: string } } }[] | null;
};

export function hasGiftVoucher(order: GiftOrderLike | null | undefined) {
  return (order?.couponCodes ?? []).some(isGiftVoucher);
}

export function giftComboLines<O extends GiftOrderLike>(order: O | null | undefined) {
  return (order?.lines ?? []).filter((l) => isGiftComboSlug(l.productVariant.product.slug)) as NonNullable<O['lines']>[number][];
}

/** An order that is (or was) a gift redemption: TEKYSYD plus a combo. */
export function isGiftOrder(order: GiftOrderLike | null | undefined) {
  return hasGiftVoucher(order) && giftComboLines(order).length > 0;
}

/**
 * Why an order holding TEKYSYD can't go through the gift checkout, or null
 * when it can.
 * - no-combo: TEKYSYD on a normal order. It only gives free delivery there,
 *   and placing the order would use up the one redemption.
 * - signed-out: the discount only applies to the winner's account.
 * - not-winner: signed in, but the promotion gave this account nothing.
 * - not-only-combo: the gift order must hold exactly one combo, quantity 1
 *   (the promotion makes every combo line free).
 */
export type GiftOrderProblem = 'no-combo' | 'signed-out' | 'not-winner' | 'not-only-combo';

export function giftOrderProblem(order: GiftOrderLike | null | undefined, signedIn: boolean): GiftOrderProblem | null {
  if (!hasGiftVoucher(order)) return null;
  const lines = order?.lines ?? [];
  const combos = giftComboLines(order);
  if (combos.length === 0) return lines.length ? 'no-combo' : null;
  if (!signedIn) return 'signed-out';
  if ((order?.discounts ?? []).length === 0) return 'not-winner';
  if (lines.length !== 1 || combos.length !== 1 || combos[0].quantity !== 1) return 'not-only-combo';
  return null;
}

/* ------------------------------------------------- Recipient address */

/**
 * The recipient's address goes in the normal address fields, like any
 * checkout: streetLine1 is the delivery area id (NCM needs a real area to
 * quote), city and province come from the same list, and ward, street/tole
 * and house no./landmark share streetLine2, e.g.
 * "Ward 4 | Tole: Thamel Marg | Landmark: Opposite Big Mart".
 */
export type GiftStreetDetails = { ward: string; tole: string; landmark?: string };

const clean = (v: string | undefined) => (v ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();

export function composeStreetLine2({ ward, tole, landmark }: GiftStreetDetails) {
  return [`Ward ${clean(ward)}`, `Tole: ${clean(tole)}`, clean(landmark) ? `Landmark: ${clean(landmark)}` : '']
    .filter(Boolean)
    .join(' | ');
}

export function parseStreetLine2(value: string | null | undefined): GiftStreetDetails {
  const out: GiftStreetDetails = { ward: '', tole: '', landmark: '' };
  for (const part of (value ?? '').split(' | ')) {
    const p = part.trim();
    if (/^Ward /.test(p)) out.ward = p.slice(5).trim();
    else if (/^Tole: /.test(p)) out.tole = p.slice(6).trim();
    else if (/^Landmark: /.test(p)) out.landmark = p.slice(10).trim();
  }
  return out;
}
