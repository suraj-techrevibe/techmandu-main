import applePay from '~/assets/svgs/payment-methods/apple-pay.svg';
import googlePay from '~/assets/svgs/payment-methods/google-pay.svg';
import khalti from '~/assets/svgs/payment-methods/khalti.svg';
import mastercard from '~/assets/svgs/payment-methods/mastercard.svg';
import visa from '~/assets/svgs/payment-methods/visa.svg';
import { cn } from '~/lib/utils';

const marks = [
  { name: 'Khalti', src: khalti, className: 'h-[22px]' },
  { name: 'Visa', src: visa, className: 'h-3' },
  { name: 'Mastercard', src: mastercard, className: 'h-[18px]' },
  { name: 'Apple Pay', src: applePay, className: 'h-[18px]' },
  { name: 'Google Pay', src: googlePay, className: 'h-[18px]' },
];

/**
 * Accepted payment methods as their real marks, each on a white chip. Keep
 * in step with the payment methods enabled in Vendure: Khalti, and Stripe
 * (cards, plus Apple Pay and Google Pay through Express Checkout).
 */
export function PaymentMarks({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' }) {
  const chip = cn(
    'flex items-center justify-center rounded-[8px] bg-white shadow-e1 ring-1 ring-black/5',
    size === 'sm' ? 'h-7 min-w-[44px] px-2' : 'h-9 min-w-[56px] px-2.5',
  );
  return (
    <ul className={cn('flex flex-wrap items-center gap-2', className)} aria-label="Payment methods we accept">
      {marks.map((m) => (
        <li key={m.name} className={chip}>
          <img src={m.src} alt={m.name} className={cn('w-auto', m.className)} loading="lazy" />
        </li>
      ))}
    </ul>
  );
}
