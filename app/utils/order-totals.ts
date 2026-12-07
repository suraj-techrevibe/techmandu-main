/**
 * Money for an order summary that adds up on screen.
 *
 * Vendure's `subTotal` and `shippingWithTax` already have every promotion
 * taken off, while `discounts` lists those same promotions. Showing both
 * counts each promotion twice. So a summary shows items and delivery before
 * promotions, then each promotion, then the total:
 *   items + delivery + surcharges − discounts = totalWithTax
 */
type Line = { linePriceWithTax: number; discountedLinePriceWithTax?: number | null };
type Order = {
  lines: Line[];
  shippingWithTax: number;
  shippingLines?: { priceWithTax: number }[] | null;
  discounts?: { description: string; amountWithTax: number }[] | null;
};

export function orderTotals(order: Order) {
  const items = order.lines.reduce((sum, l) => sum + l.linePriceWithTax, 0);
  const delivery = order.shippingLines?.length
    ? order.shippingLines.reduce((sum, s) => sum + s.priceWithTax, 0)
    : order.shippingWithTax;
  const discounts = (order.discounts ?? [])
    .filter((d) => d.amountWithTax !== 0)
    .map((d) => ({ label: d.description || 'Discount', amount: Math.abs(d.amountWithTax) }));
  return { items, delivery, discounts };
}

/** What the shopper pays for this line after promotions on it. */
export function linePaid(line: Line) {
  return line.discountedLinePriceWithTax ?? line.linePriceWithTax;
}

/** How much a promotion takes off this line (0 when none applies). */
export function lineSaving(line: Line) {
  return line.discountedLinePriceWithTax == null ? 0 : Math.max(0, line.linePriceWithTax - line.discountedLinePriceWithTax);
}
