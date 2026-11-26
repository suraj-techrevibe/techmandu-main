import { AU, EU, GB, IN, NP, US, type FlagComponent } from 'country-flag-icons/react/1x1';
import { cn } from '~/lib/utils';

const FLAGS: Record<string, FlagComponent> = { NPR: NP, USD: US, AUD: AU, EUR: EU, GBP: GB, INR: IN };

/** A round flag for a currency; falls back to the code's first letters. */
export function CurrencyFlag({ code, className }: { code: string; className?: string }) {
  const Flag = FLAGS[code];
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-[9px] font-bold text-ink-700 ring-1 ring-black/10',
        className,
      )}
    >
      {Flag ? <Flag className="h-full w-full" /> : code.slice(0, 2)}
    </span>
  );
}
