import { ChevronDown, ChevronRight, Loader2 } from 'lucide-react';
import { ReactNode } from 'react';
import { cn } from '~/lib/utils';

interface PaymentMethodOptionProps {
  /** Logo or icon for the method, rendered in a fixed-size tile. */
  logo: ReactNode;
  title: string;
  description?: string | null;
  type?: 'submit' | 'button';
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** For options that expand in place (e.g. a card form) rather than navigate. */
  expanded?: boolean;
  /** Wider logo tile for word-mark logos. */
  wideLogo?: boolean;
}

/**
 * A selectable payment method row: logo, name, short description and an
 * affordance on the right. Used for every method on the payment step so they
 * line up as one consistent list.
 */
export function PaymentMethodOption({
  logo,
  title,
  description,
  type = 'submit',
  onClick,
  disabled,
  loading,
  expanded,
  wideLogo,
}: PaymentMethodOptionProps) {
  const isExpandable = expanded !== undefined;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-expanded={isExpandable ? expanded : undefined}
      className={cn(
        'group flex w-full items-center gap-3 rounded-xl border bg-white p-3 text-left transition-all sm:gap-4 sm:p-4',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
        'disabled:cursor-not-allowed',
        expanded
          ? 'border-primary shadow-sm'
          : 'border-gray-200 hover:border-primary/50 hover:shadow-sm disabled:hover:border-gray-200 disabled:hover:shadow-none',
        disabled && !loading && 'opacity-60',
      )}
    >
      <span
        className={cn(
          'flex h-12 flex-shrink-0 items-center justify-center rounded-lg border border-gray-100 bg-white p-2',
          wideLogo ? 'w-20 sm:w-24' : 'w-12',
        )}
      >
        {logo}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-gray-900">{title}</span>
        {description && (
          <span className="mt-0.5 block text-xs text-gray-500 sm:text-sm">
            {description}
          </span>
        )}
      </span>

      <span className="flex-shrink-0 text-gray-400 transition-colors group-hover:text-primary">
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        ) : isExpandable ? (
          <ChevronDown
            className={cn(
              'h-5 w-5 transition-transform',
              expanded && 'rotate-180 text-primary',
            )}
          />
        ) : (
          <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
        )}
      </span>
    </button>
  );
}
