import { cn } from '~/lib/utils';

/** A small ring spinner for inline busy states (buttons, inputs). */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('animate-spin', className)}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The brand loader: the logo's pagoda tiers light up bottom to top, like a
 * circuit powering on. For page-level and section loading, not buttons.
 */
export function PagodaLoader({
  className,
  label = 'Loading',
}: {
  className?: string;
  label?: string;
}) {
  const tiers = [
    { d: 'M14 52h36l-4-6H18z', delay: '0ms', fill: 'fill-brand-700' },
    { d: 'M10 44h44l-6-8H16z', delay: '150ms', fill: 'fill-flame-500' },
    { d: 'M16 34h32l-5-7H21z', delay: '300ms', fill: 'fill-brand-700' },
    { d: 'M12 25h40l-8-7H20z', delay: '450ms', fill: 'fill-flame-500' },
    { d: 'M29 16h6l-1-6c-1-2-3-2-4 0z', delay: '600ms', fill: 'fill-brand-700' },
  ];
  return (
    <div role="status" className={cn('inline-flex flex-col items-center gap-3', className)}>
      <svg viewBox="0 0 64 60" className="h-12 w-12" aria-hidden="true">
        {tiers.map((t) => (
          <path
            key={t.d}
            d={t.d}
            className={cn(t.fill, 'animate-tier-fill')}
            style={{ animationDelay: t.delay }}
          />
        ))}
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}
