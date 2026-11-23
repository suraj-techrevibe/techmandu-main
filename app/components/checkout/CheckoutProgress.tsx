import { Check, CreditCard, ShoppingBag, Truck } from 'lucide-react';
import { Fragment } from 'react';
import { cn } from '~/lib/utils';

const STEPS = [
  { key: 'cart', label: 'Cart', Icon: ShoppingBag },
  { key: 'shipping', label: 'Checkout', Icon: Truck },
  { key: 'payment', label: 'Payment', Icon: CreditCard },
] as const;

export type CheckoutStep = (typeof STEPS)[number]['key'];

/**
 * Cart → Checkout → Payment progress indicator. Scales down on phones so the
 * three steps always fit on one line.
 */
export function CheckoutProgress({
  current,
  className,
}: {
  current: CheckoutStep;
  className?: string;
}) {
  const currentIndex = STEPS.findIndex((step) => step.key === current);

  return (
    <nav aria-label="Checkout progress" className={cn('w-full', className)}>
      <ol className="mx-auto flex max-w-md items-start">
        {STEPS.map(({ key, label, Icon }, index) => {
          const isComplete = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <Fragment key={key}>
              {index > 0 && (
                <li
                  aria-hidden="true"
                  className={cn(
                    'mx-2 mt-5 h-0.5 flex-1 rounded-full sm:mx-3 sm:mt-6',
                    index <= currentIndex ? 'bg-primary/60' : 'bg-gray-200',
                  )}
                />
              )}
              <li
                className="flex w-16 flex-col items-center gap-2 sm:w-20"
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span
                  className={cn(
                    'flex size-10 items-center justify-center rounded-full transition-colors sm:size-12',
                    isCurrent &&
                      'bg-primary text-white shadow-md ring-4 ring-primary/15',
                    isComplete && 'bg-primary/10 text-primary',
                    !isCurrent &&
                      !isComplete &&
                      'border border-gray-200 bg-gray-50 text-gray-400',
                  )}
                >
                  {isComplete ? (
                    <Check className="size-5" strokeWidth={2.5} />
                  ) : (
                    <Icon className="size-5" />
                  )}
                </span>
                <span
                  className={cn(
                    'text-xs font-medium sm:text-sm',
                    isCurrent
                      ? 'text-primary'
                      : isComplete
                      ? 'text-gray-700'
                      : 'text-gray-400',
                  )}
                >
                  {label}
                </span>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
