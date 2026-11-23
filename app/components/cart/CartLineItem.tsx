import { Link, useOutletContext } from '@remix-run/react';
import { Trash2 } from 'lucide-react';
import { DynamicPrice } from '~/components/products/DynamicPrice';
import { OrderDetailFragment } from '~/generated/graphql';
import { QuantityControl } from './QuantityControl';
import { PLACEHOLDER_IMAGE } from '~/constants';

interface CartLineItemProps {
  line: OrderDetailFragment['lines'][0];
  isLoading?: boolean;
  removeItem: (lineId: string) => void;
}

export function CartLineItem({
  line,
  isLoading = false,
  removeItem,
}: CartLineItemProps) {
  const context = useOutletContext<any>();
  const adjustOrderLine = context?.adjustOrderLine;
  const productUrl = `/products/${line.productVariant.product.slug}`;

  return (
    <div
      className="rounded-2xl border border-gray-200 bg-white p-3 transition-opacity duration-200 sm:p-4"
      style={{
        opacity: isLoading ? 0.5 : 1,
        pointerEvents: isLoading ? 'none' : 'auto',
      }}
    >
      <div className="flex gap-3 sm:gap-4">
        {/* Product image */}
        <Link
          to={productUrl}
          className="flex-shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50"
        >
          <img
            src={
              line.featuredAsset?.preview
                ? line.featuredAsset?.preview + '?preset=thumb'
                : PLACEHOLDER_IMAGE
            }
            alt={line.productVariant.name}
            className="size-20 object-cover sm:size-24"
          />
        </Link>

        {/* Details */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                to={productUrl}
                className="line-clamp-2 text-sm font-medium text-gray-900 hover:text-primary2 sm:text-base"
              >
                {line.productVariant.name}
              </Link>
              {line.quantity > 1 && (
                <p className="mt-0.5 text-xs text-gray-500">
                  <DynamicPrice priceWithTax={line.unitPriceWithTax} /> each
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeItem(line.id)}
              className="-mr-1 -mt-1 flex-shrink-0 rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
              aria-label={`Remove ${line.productVariant.name} from cart`}
            >
              <Trash2 className="size-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <QuantityControl
              quantity={line.quantity}
              onAdjust={(newQty) => adjustOrderLine?.(line.id, newQty)}
              min={1}
              compact
            />
            <span className="text-base font-semibold text-gray-900">
              <DynamicPrice priceWithTax={line.linePriceWithTax} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
