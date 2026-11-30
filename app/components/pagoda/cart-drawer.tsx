import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { Button, EmptyState, formatMoney, Price, QuantityStepper, RemoveButton, Sheet } from '~/components/ds';
import { PLACEHOLDER_IMAGE } from '~/constants';
import { cn } from '~/lib/utils';
import type { CartLoaderData } from '~/routes/api.active-order';
import { lineSaving } from '~/utils/order-totals';
import { useCartPending } from '~/utils/use-cart-pending';

/**
 * The cart as a side sheet. Lines being updated dim in place; quantity and
 * remove go through the shared `active-order` fetcher so the header count,
 * totals and toasts stay in sync.
 */
export function CartDrawer({
  open,
  onClose,
  activeOrder,
  adjustOrderLine,
  removeItem,
}: {
  open: boolean;
  onClose: (open: boolean) => void;
  activeOrder: CartLoaderData['activeOrder'];
  adjustOrderLine?: (lineId: string, quantity: number) => void;
  removeItem?: (lineId: string) => void;
}) {
  const location = useLocation();
  const editable = !location.pathname.startsWith('/checkout');
  const cart = useCartPending();
  const lines = activeOrder?.lines ?? [];
  const count = activeOrder?.totalQuantity ?? 0;
  const currency = activeOrder?.currencyCode ?? 'NPR';

  return (
    <Sheet
      open={open}
      onOpenChange={onClose}
      title="Your cart"
      description={count ? `${count} item${count === 1 ? '' : 's'}` : 'Nothing here yet'}
      footer={
        lines.length ? (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-body text-ink-600">Subtotal</span>
              <Price amount={activeOrder?.subTotalWithTax ?? 0} currency={currency} size="lg" showSavings={false} />
            </div>
            <p className="text-small text-ink-500">Taxes included. Delivery is calculated at checkout.</p>
            <div className="grid gap-2">
              <Button asChild block size="lg">
                <Link to="/checkout" onClick={() => onClose(false)}>
                  Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild block variant="ghost">
                <Link to="/cart" onClick={() => onClose(false)}>
                  View full cart
                </Link>
              </Button>
            </div>
          </div>
        ) : undefined
      }
    >
      {lines.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag />}
          title="Your cart is empty"
          action={
            <Button variant="outline" onClick={() => onClose(false)}>
              Keep shopping
            </Button>
          }
        >
          Find something you love and it will wait for you here.
        </EmptyState>
      ) : (
        <ul className="-my-2 divide-y divide-ink-100">
          {lines.map((line, i) => {
            const href = `/products/${line.productVariant.product.slug}`;
            return (
              <li
                key={line.id}
                className="flex animate-rise gap-4 py-4"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <Link to={href} onClick={() => onClose(false)} className="h-20 w-20 shrink-0 rounded-[12px] bg-ink-50 p-2">
                  <img
                    src={line.featuredAsset?.preview ? `${line.featuredAsset.preview}?preset=thumb&format=webp` : PLACEHOLDER_IMAGE}
                    alt=""
                    className="h-full w-full object-contain mix-blend-multiply"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={href} onClick={() => onClose(false)} className="line-clamp-2 text-body font-medium text-ink-900 hover:text-brand-700">
                      {line.productVariant.name}
                    </Link>
                    {editable && (
                      <RemoveButton
                        label={`Remove ${line.productVariant.name}`}
                        onClick={() => removeItem?.(line.id)}
                        pending={cart.removing(line.id)}
                        className="-mr-2 -mt-1"
                      />
                    )}
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    {editable ? (
                      <QuantityStepper size="sm" value={line.quantity} min={1} onChange={(q) => adjustOrderLine?.(line.id, q)} pending={cart.adjusting(line.id)} />
                    ) : (
                      <span className="text-small text-ink-500">Qty {line.quantity}</span>
                    )}
                    <Price amount={line.linePriceWithTax} currency={currency} size="sm" showSavings={false} />
                  </div>
                  {lineSaving(line) > 0 && (
                    <p className="ds-tabular text-small font-semibold text-success-700">Promotion −{formatMoney(lineSaving(line), currency)}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Sheet>
  );
}
