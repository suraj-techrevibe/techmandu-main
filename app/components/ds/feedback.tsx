import { AlertTriangle, Check, CheckCircle2, ChevronRight, Info, Search, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '~/lib/utils';

/* ------------------------------------------------------------------ Alert */

const alertTones = {
  info: { box: 'border-brand-100 bg-brand-50/60', icon: 'text-brand-600', Icon: Info },
  success: { box: 'border-success-100 bg-success-50', icon: 'text-success-600', Icon: CheckCircle2 },
  warning: { box: 'border-warning-100 bg-warning-50', icon: 'text-warning-600', Icon: AlertTriangle },
  danger: { box: 'border-danger-100 bg-danger-50', icon: 'text-danger-600', Icon: XCircle },
};

export function Alert({
  tone = 'info',
  title,
  children,
  action,
}: {
  tone?: keyof typeof alertTones;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  const t = alertTones[tone];
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex animate-rise gap-3 rounded-card border p-4', t.box)}>
      <t.Icon className={cn('mt-0.5 h-5 w-5 shrink-0', t.icon)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-body font-semibold text-ink-900">{title}</p>
        {children && <div className="mt-0.5 text-small text-ink-600">{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}

/* -------------------------------------------------------- Checkout stepper */

/** The connector fills left to right as steps complete. */
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center">
      {steps.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={label} className={cn('flex items-center', i < steps.length - 1 && 'flex-1')}>
            <div className="flex flex-col items-center gap-2 sm:flex-row">
              <span
                aria-current={state === 'current' ? 'step' : undefined}
                className={cn(
                  'ds-tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-small font-bold transition-[background-color,color,box-shadow] duration-slow ease-out-expo',
                  state === 'done' && 'bg-brand-700 text-white',
                  state === 'current' && 'bg-white text-brand-700 shadow-[0_0_0_2px_theme(colors.brand.700),0_0_0_6px_theme(colors.brand.100)]',
                  state === 'todo' && 'bg-ink-100 text-ink-500',
                )}
              >
                {state === 'done' ? <Check className="h-4 w-4 animate-pop" strokeWidth={3} /> : i + 1}
              </span>
              <span className={cn('text-small font-medium', state === 'todo' ? 'text-ink-500' : 'text-ink-900')}>{label}</span>
            </div>
            {i < steps.length - 1 && (
              <span className="mx-3 h-0.5 flex-1 overflow-hidden rounded-full bg-ink-200">
                <span
                  className="block h-full origin-left rounded-full bg-brand-700 transition-transform duration-slower ease-in-out-quart"
                  style={{ transform: `scaleX(${i < current ? 1 : 0})` }}
                />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ----------------------------------------------------------- Empty state */

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <div className="relative mb-5 flex h-20 w-20 items-center justify-center">
        {/* A circuit ring echoes the logo's traces. */}
        <svg viewBox="0 0 80 80" className="absolute inset-0 text-ink-200" aria-hidden="true">
          <circle cx="40" cy="40" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 5" />
          <circle cx="40" cy="2" r="3" className="fill-flame-500" />
          <circle cx="78" cy="40" r="3" className="fill-brand-400" />
        </svg>
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-50 text-ink-600 [&_svg]:h-7 [&_svg]:w-7">{icon}</span>
      </div>
      <h3 className="font-display text-title-lg text-ink-950">{title}</h3>
      {children && <p className="mt-1.5 max-w-sm text-body text-ink-500">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------ Breadcrumbs */

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-small">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-ink-300" aria-hidden="true" />}
            {item.href && i < items.length - 1 ? (
              <a href={item.href} className="rounded px-1 text-ink-500 transition-colors hover:text-ink-950 focus-visible:outline-none focus-visible:shadow-focus">
                {item.label}
              </a>
            ) : (
              <span aria-current="page" className="px-1 font-medium text-ink-900">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ------------------------------------------------------------- Kbd/search */

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-ink-200 border-b-2 bg-white px-1 font-text text-[11px] font-semibold text-ink-500">
      {children}
    </kbd>
  );
}

/** Looks like a field, behaves like a button that opens the search palette. */
export function SearchTrigger({ onClick, placeholder = 'Search phones, laptops, accessories…' }: { onClick?: () => void; placeholder?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group/search flex h-11 w-full items-center gap-3 rounded-full border border-ink-200 bg-ink-50 pl-4 pr-2 text-left text-body text-ink-500 transition-[background-color,border-color,box-shadow] duration-base ease-out-expo hover:border-ink-300 hover:bg-white focus-visible:outline-none focus-visible:shadow-focus"
    >
      <Search className="h-[18px] w-[18px] text-ink-400 transition-transform duration-base ease-spring group-hover/search:scale-110 group-hover/search:text-brand-600" />
      <span className="flex-1 truncate">{placeholder}</span>
      <span className="hidden items-center gap-1 sm:flex">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </span>
    </button>
  );
}

/* -------------------------------------------------------- Brand flourish */

/**
 * A circuit trace that draws itself, taken from the logo's wiring. Use it
 * sparingly to divide hero sections; never inside dense UI.
 */
export function CircuitDivider({ className }: { className?: string }) {
  const dots = [
    { left: '40.5%', cls: 'h-1.5 w-1.5 bg-brand-500' },
    { left: '50%', cls: 'h-2 w-2 bg-flame-500' },
    { left: '59.5%', cls: 'h-1.5 w-1.5 bg-brand-500' },
  ];
  return (
    <div className={cn('relative h-6 w-full', className)} aria-hidden="true">
      {/* The line stretches with the container; the dots are HTML so they stay round. */}
      <svg viewBox="0 0 400 24" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 12h150l12-8h76l12 8h150" fill="none" className="stroke-ink-200" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <path
          d="M0 12h150l12-8h76l12 8h150"
          fill="none"
          className="stroke-flame-500 animate-trace"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          pathLength={100}
          strokeDasharray="18 100"
          strokeLinecap="round"
        />
      </svg>
      {dots.map((d) => (
        <span key={d.left} className={cn('absolute top-[16.6%] -translate-x-1/2 -translate-y-1/2 rounded-full', d.cls)} style={{ left: d.left }} />
      ))}
    </div>
  );
}
