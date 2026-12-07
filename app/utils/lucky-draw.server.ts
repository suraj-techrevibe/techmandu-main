import { CurrencyCode } from '~/generated/graphql';
import { getGiftComboProduct, getRecentCustomerOrders } from '~/providers/lucky-draw/lucky-draw';
import { formatMoney, nprPerUnit } from '~/utils/currency';
import { getStorefrontCurrencies } from '~/utils/currency.server';
import { GIFT_COMBO_SLUGS, giftComboLines, isGiftOrder, type GiftCombo } from '~/utils/lucky-draw';

/** Whole units, no decimals: the value is only indicative. */
function formatWhole(minor: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      currencyDisplay: currency === CurrencyCode.Npr ? 'narrowSymbol' : 'symbol',
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    }).format(Math.round(minor / 100));
  } catch {
    return formatMoney(minor, currency);
  }
}

/**
 * The three combos, in order. Name, image and description come from the
 * product, so admins edit them in the dashboard. A combo that is disabled
 * or missing is left out. The value is shown in AUD, converted the same way
 * the currency switcher converts prices.
 */
export async function getGiftCombos(request: Request): Promise<GiftCombo[]> {
  const [products, currencies] = await Promise.all([
    Promise.all(GIFT_COMBO_SLUGS.map((slug) => getGiftComboProduct(slug, { request }).catch(() => null))),
    getStorefrontCurrencies(),
  ]);
  const audRate = nprPerUnit(CurrencyCode.Aud, currencies);
  return products.flatMap((product) => {
    const variant = product?.variants[0];
    if (!product || !variant) return [];
    const toNpr = nprPerUnit(variant.currencyCode, currencies);
    const value =
      audRate && toNpr
        ? formatWhole((variant.priceWithTax * toNpr) / audRate, CurrencyCode.Aud)
        : formatWhole(variant.priceWithTax, variant.currencyCode);
    return [
      {
        slug: product.slug,
        name: product.name,
        description: product.description,
        image: product.featuredAsset?.preview ?? product.assets[0]?.preview,
        variantId: variant.id,
        available: variant.stockLevel !== 'OUT_OF_STOCK',
        value,
      },
    ];
  });
}

export type RedeemedGift = {
  code: string;
  placedAt?: string | null;
  combo: string;
  recipient?: string | null;
  city?: string | null;
};

/** The signed-in customer's placed gift order, if they already redeemed. */
export async function getRedeemedGift(request: Request): Promise<RedeemedGift | null> {
  try {
    const orders = await getRecentCustomerOrders({ request });
    const order = orders.find((o) => isGiftOrder(o));
    if (!order) return null;
    return {
      code: order.code,
      placedAt: order.orderPlacedAt,
      combo: giftComboLines(order)[0]?.productVariant.name ?? 'Gift combo',
      recipient: order.shippingAddress?.fullName,
      city: order.shippingAddress?.city,
    };
  } catch {
    return null;
  }
}
