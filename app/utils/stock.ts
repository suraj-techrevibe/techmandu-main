/**
 * The variant a product card should show and add to the cart: the first one
 * that can still be bought, falling back to the first variant when every
 * variant is sold out (so the card can show it as out of stock).
 */
export function pickPurchasableVariant<T extends { stockLevel: string }>(
  variants: T[] | null | undefined,
): T | undefined {
  return (
    variants?.find((variant) => variant.stockLevel !== 'OUT_OF_STOCK') ??
    variants?.[0]
  );
}
