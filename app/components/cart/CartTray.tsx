import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Link, useFetcher, useLocation } from 'react-router';
import { ChevronRightIcon, ShoppingBag, Trash2 } from 'lucide-react';
import { Fragment } from 'react';
import { PLACEHOLDER_IMAGE } from '~/constants';
import { useCurrency } from '~/contexts/currencyContext';
import { cn } from '~/lib/utils';
import { CartLoaderData } from '~/routes/api.active-order';
import { DynamicPrice } from '../products/DynamicPrice';
import { QuantityControl } from './QuantityControl';

type OrderLine = NonNullable<CartLoaderData['activeOrder']>['lines'][number];

export function CartTray({
  open,
  onClose,
  activeOrder,
  adjustOrderLine,
  removeItem,
}: {
  open: boolean;
  onClose: (closed: boolean) => void;
  activeOrder: CartLoaderData['activeOrder'];
  adjustOrderLine?: (lineId: string, quantity: number) => void;
  removeItem?: (lineId: string) => void;
}) {
  const { currency } = useCurrency();
  const currencyCode = activeOrder?.currencyCode || currency;
  const location = useLocation();
  const editable = !location.pathname.startsWith('/checkout');

  // Same fetcher instance as useActiveOrder(), so we can tell which line is
  // currently being updated/removed and dim it while the request is in flight.
  const activeOrderFetcher = useFetcher({ key: 'active-order' });
  const pendingLineId =
    activeOrderFetcher.state !== 'idle'
      ? activeOrderFetcher.formData?.get('lineId')
      : null;

  const lines = activeOrder?.lines ?? [];
  const itemCount = activeOrder?.totalQuantity ?? 0;
  const close = () => onClose(false);

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog
        as="div"
        className="fixed inset-0 overflow-hidden z-50"
        onClose={onClose}
      >
        <div className="absolute inset-0 overflow-hidden">
          <Transition.Child
            as={Fragment}
            enter="ease-in-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in-out duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div aria-hidden="true" className="absolute inset-0 bg-gray-900/50 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-y-0 right-0 pl-6 sm:pl-10 max-w-full flex">
            <Transition.Child
              as={Fragment}
              enter="transform transition ease-in-out duration-300 sm:duration-300"
              enterFrom="translate-x-full"
              enterTo="translate-x-0"
              leave="transform transition ease-in-out duration-300 sm:duration-300"
              leaveFrom="translate-x-0"
              leaveTo="translate-x-full"
            >
              <Dialog.Panel className="w-screen max-w-md min-w-0">
                <div className="h-full flex flex-col bg-white shadow-2xl">
                  {/* Header */}
                  <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
                    <div className="flex items-center gap-2">
                      <Dialog.Title className="text-base sm:text-lg font-semibold text-gray-900">
                        Your Cart
                      </Dialog.Title>
                      {itemCount > 0 && (
                        <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                          {itemCount} {itemCount === 1 ? 'item' : 'items'}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="-mr-2 rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      onClick={close}
                    >
                      <span className="sr-only">Close cart</span>
                      <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Items */}
                  <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6">
                    {lines.length > 0 ? (
                      <ul role="list" className="divide-y divide-gray-100">
                        {lines.map((line, index) => (
                          <CartTrayLine
                            key={line.id}
                            line={line}
                            index={index}
                            currencyCode={currencyCode}
                            editable={editable}
                            isPending={pendingLineId === line.id}
                            onNavigate={close}
                            removeItem={removeItem}
                            adjustOrderLine={adjustOrderLine}
                          />
                        ))}
                      </ul>
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/5">
                          <ShoppingBag
                            className="h-7 w-7 text-primary"
                            strokeWidth={1.75}
                          />
                        </div>
                        <h3 className="mt-4 text-base font-semibold text-gray-900">
                          Your cart is empty
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          Looks like you haven&apos;t added anything yet.
                        </p>
                        <button
                          type="button"
                          onClick={close}
                          className="mt-6 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a2654]"
                        >
                          Continue Shopping
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Summary & actions */}
                  {lines.length > 0 && editable && (
                    <div className="border-t border-gray-100 bg-white px-4 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6 shadow-[0_-4px_12px_-6px_rgba(0,0,0,0.08)]">
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm text-gray-600">Subtotal</span>
                        <span className="text-base sm:text-lg font-semibold text-gray-900">
                          <DynamicPrice
                            currencyCode={currencyCode}
                            priceWithTax={activeOrder?.subTotalWithTax ?? 0}
                          />
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Shipping is calculated at checkout.
                      </p>

                      <div className="mt-4 grid gap-2">
                        <Link
                          to="/checkout"
                          onClick={close}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1a2654] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                        >
                          Proceed to Checkout
                          <ChevronRightIcon className="h-4 w-4" />
                        </Link>
                        <Link
                          to="/cart"
                          onClick={close}
                          className="flex w-full items-center justify-center rounded-xl border border-primary px-4 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                        >
                          View Cart
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

function CartTrayLine({
  line,
  index,
  currencyCode,
  editable,
  isPending,
  onNavigate,
  removeItem,
  adjustOrderLine,
}: {
  line: OrderLine;
  index: number;
  currencyCode: string;
  editable: boolean;
  isPending: boolean;
  onNavigate: () => void;
  removeItem?: (lineId: string) => void;
  adjustOrderLine?: (lineId: string, quantity: number) => void;
}) {
  const productUrl = `/products/${line.productVariant.product.slug}`;

  return (
    <li
      className={cn(
        'flex gap-3 py-4 sm:gap-4 sm:py-5 transition-opacity',
        'animate-in fade-in slide-in-from-right-2 duration-300 fill-mode-backwards',
        isPending && 'pointer-events-none opacity-50',
      )}
      // Gentle stagger when the drawer opens; capped so long carts don't lag
      style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
    >
      <Link
        to={productUrl}
        onClick={onNavigate}
        className="h-16 w-16 sm:h-20 sm:w-20 flex-shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50 p-1"
      >
        <img
          src={
            line.featuredAsset?.preview
              ? line.featuredAsset.preview + '?preset=thumb'
              : PLACEHOLDER_IMAGE
          }
          alt={line.productVariant.name}
          className="h-full w-full object-contain mix-blend-multiply"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={productUrl}
            onClick={onNavigate}
            className="text-sm font-medium leading-snug text-gray-900 line-clamp-2 transition-colors hover:text-primary"
          >
            {line.productVariant.name}
          </Link>
          {editable && (
            <button
              type="button"
              onClick={() => removeItem?.(line.id)}
              aria-label={`Remove ${line.productVariant.name}`}
              className="-mr-1.5 -mt-1 flex-shrink-0 rounded-md p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        {line.quantity > 1 && (
          <p className="mt-0.5 text-xs text-gray-500">
            <DynamicPrice
              currencyCode={currencyCode}
              priceWithTax={line.unitPriceWithTax}
            />{' '}
            each
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          {editable ? (
            <QuantityControl
              quantity={line.quantity}
              onAdjust={(newQty) => adjustOrderLine?.(line.id, newQty)}
              min={1}
              compact
            />
          ) : (
            <span className="text-xs text-gray-500">Qty {line.quantity}</span>
          )}
          <span className="whitespace-nowrap text-sm font-semibold text-gray-900">
            <DynamicPrice
              currencyCode={currencyCode}
              priceWithTax={line.linePriceWithTax}
            />
          </span>
        </div>
      </div>
    </li>
  );
}
