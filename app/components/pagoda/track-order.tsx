import { Check, CircleX, CreditCard, PackageCheck, ReceiptText, Search, Truck } from 'lucide-react';
import { Form, useNavigation } from 'react-router';
import { Button, Input } from '~/components/ds';
import { cn } from '~/lib/utils';

/**
 * Order code lookup. A plain GET to /track-order, so the result URL is
 * shareable and works without JavaScript.
 */
export function TrackOrderForm({
  defaultCode,
  defaultEmail,
  askEmail = true,
  action = '/track-order',
  className,
}: {
  defaultCode?: string;
  defaultEmail?: string;
  /** Guests prove ownership with the order email; signed-in customers don't need to. */
  askEmail?: boolean;
  action?: string;
  className?: string;
}) {
  const navigation = useNavigation();
  const busy = navigation.state !== 'idle' && navigation.location?.pathname === action;
  return (
    <Form
      method="get"
      action={action}
      className={cn('grid gap-3 sm:items-start', askEmail ? 'sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]' : 'sm:grid-cols-[minmax(0,1fr)_auto]', className)}
    >
      <Input
        label="Order code"
        name="ordercode"
        defaultValue={defaultCode}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        required
        leadingIcon={<Search />}
        className="uppercase tracking-wide"
      />
      {askEmail && <Input label="Email" name="email" type="email" defaultValue={defaultEmail} autoComplete="email" required />}
      <Button type="submit" loading={busy} className="sm:mt-[26px]">
        Track order
      </Button>
      <p className={cn('text-small text-ink-500', askEmail ? 'sm:col-span-3' : 'sm:col-span-2')}>
        {askEmail ? 'Both are in your order confirmation email.' : 'It’s in your order confirmation email.'}
      </p>
    </Form>
  );
}

const steps = [
  { label: 'Order placed', icon: ReceiptText },
  { label: 'Payment confirmed', icon: CreditCard },
  { label: 'Shipped', icon: Truck },
  { label: 'Delivered', icon: PackageCheck },
];

/** How far along an order is, 0–4, from its Vendure state. */
export function orderProgress(state: string) {
  switch (state) {
    case 'PaymentAuthorized':
      return 1;
    case 'PaymentSettled':
      return 2;
    case 'PartiallyShipped':
    case 'Shipped':
      return 3;
    case 'PartiallyDelivered':
    case 'Delivered':
      return 4;
    default:
      return 0;
  }
}

/** Human labels for Vendure order states. */
export function orderStateLabel(state: string) {
  const labels: Record<string, string> = {
    AddingItems: 'In cart',
    ArrangingPayment: 'Awaiting payment',
    PaymentAuthorized: 'Order placed',
    PaymentSettled: 'Paid',
    PartiallyShipped: 'Partly shipped',
    Shipped: 'Shipped',
    PartiallyDelivered: 'Partly delivered',
    Delivered: 'Delivered',
    Cancelled: 'Cancelled',
    Modifying: 'Being updated',
    ArrangingAdditionalPayment: 'Awaiting payment',
  };
  return labels[state] ?? state.replace(/([a-z])([A-Z])/g, '$1 $2');
}

/** Four-step tracker: vertical on phones, horizontal from `sm`. */
export function OrderTimeline({ state, className }: { state: string; className?: string }) {
  if (state === 'Cancelled') {
    return (
      <div className={cn('flex items-center gap-3 rounded-card bg-danger-50 p-4 text-danger-700 ring-1 ring-danger-100', className)}>
        <CircleX className="h-5 w-5 shrink-0" />
        <p className="text-body font-semibold">This order was cancelled.</p>
      </div>
    );
  }
  const done = orderProgress(state);
  return (
    <ol className={cn('grid gap-0 sm:grid-cols-4', className)}>
      {steps.map(({ label, icon: Icon }, i) => {
        const reached = i < done;
        const current = i === done - 1;
        return (
          <li key={label} className="relative flex items-center gap-4 pb-6 last:pb-0 sm:flex-col sm:gap-3 sm:pb-0 sm:text-center">
            {/* connector */}
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute left-5 top-10 h-[calc(100%-40px)] w-0.5 overflow-hidden bg-ink-200 sm:left-[calc(50%+24px)] sm:top-5 sm:h-0.5 sm:w-[calc(100%-48px)]"
              >
                <span
                  className="block h-full w-full origin-top bg-brand-700 transition-transform duration-slower ease-in-out-quart sm:origin-left"
                  style={{ transform: i < done - 1 ? 'scale(1)' : 'scale(0)', transitionDelay: `${i * 120}ms` }}
                />
              </span>
            )}
            <span
              className={cn(
                'relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-slow',
                reached ? 'bg-brand-700 text-white' : 'bg-ink-100 text-ink-400',
                current && 'shadow-[0_0_0_6px_theme(colors.brand.100)]',
              )}
            >
              {reached && !current ? <Check className="h-5 w-5" strokeWidth={2.5} /> : <Icon className="h-5 w-5" />}
            </span>
            <span className={cn('text-small font-semibold', reached ? 'text-ink-900' : 'text-ink-400')}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
