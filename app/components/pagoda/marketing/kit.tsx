import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Accordion } from '~/components/ds';
import { cn } from '~/lib/utils';

/* ------------------------------------------------------------------- Hero */

/**
 * The navy presence hero for marketing pages: the home hero's circuit grid
 * and glows, a pill eyebrow, a big display title and an optional aside
 * (image, balance card, stats) on the right.
 */
export function MarketingHero({
  pill,
  eyebrow,
  title,
  lede,
  actions,
  aside,
  footnote,
  id = 'mk-grid',
}: {
  pill?: { tag: string; text: ReactNode };
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  footnote?: ReactNode;
  id?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-950 text-white">
      <svg className="absolute inset-0 -z-10 h-full w-full opacity-[0.08]" aria-hidden="true">
        <defs>
          <pattern id={id} width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M44 0H0v44" fill="none" stroke="white" strokeWidth="1" />
            <circle cx="0" cy="0" r="1.6" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      <div className="absolute -right-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full bg-flame-600/25 blur-[120px]" aria-hidden="true" />
      <div className="absolute -bottom-48 -left-24 -z-10 h-[460px] w-[460px] rounded-full bg-brand-500/30 blur-[120px]" aria-hidden="true" />

      <div
        className={cn(
          'container grid items-center gap-12 py-14 sm:py-20 lg:py-24',
          aside && 'lg:grid-cols-[1.1fr_1fr] lg:gap-14',
        )}
      >
        <div className="min-w-0 animate-rise">
          {pill && (
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1 pl-1 pr-3 text-small text-brand-100 backdrop-blur">
              <span className="shrink-0 rounded-full bg-flame-600 px-2 py-0.5 text-[11px] font-semibold text-white">{pill.tag}</span>
              <span className="truncate">{pill.text}</span>
            </span>
          )}
          {eyebrow && <p className="text-micro uppercase text-flame-300">{eyebrow}</p>}
          <h1 className={cn('font-display text-display-2xl', (pill || eyebrow) && 'mt-5')}>{title}</h1>
          {lede && <p className="mt-6 max-w-xl text-body-lg text-brand-100">{lede}</p>}
          {actions && <div className="mt-9 flex flex-wrap gap-3">{actions}</div>}
          {footnote && <div className="mt-12 max-w-lg border-t border-white/10 pt-6">{footnote}</div>}
        </div>
        {aside && <div className="min-w-0">{aside}</div>}
      </div>
    </section>
  );
}

/** Outline button styling that reads on the navy hero. */
export const onNavyOutline = 'border-white/20 bg-white/5 text-white shadow-none hover:border-white/40 hover:bg-white/10';

/** A flame underline that draws itself under one hero word. */
export function Underlined({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg viewBox="0 0 300 16" className="absolute -bottom-2 left-0 h-3 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M2 11 C 80 3, 160 3, 298 9"
          fill="none"
          className="stroke-flame-500"
          strokeWidth="5"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          style={{ animation: 'mk-underline 900ms 400ms cubic-bezier(0.16,1,0.3,1) both' }}
        />
      </svg>
      <style>{`@keyframes mk-underline { from { stroke-dashoffset: 100 } to { stroke-dashoffset: 0 } }`}</style>
    </span>
  );
}

/* ---------------------------------------------------------------- Section */

export function Section({
  eyebrow,
  title,
  lede,
  action,
  center,
  tone = 'white',
  className,
  children,
  id,
}: {
  eyebrow?: ReactNode;
  title?: ReactNode;
  lede?: ReactNode;
  action?: ReactNode;
  center?: boolean;
  tone?: 'white' | 'tint';
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={cn('py-16 sm:py-24', tone === 'tint' ? 'bg-ink-25' : 'bg-white', className)}>
      <div className="container">
        {(title || eyebrow) && (
          <div className={cn('mb-10 flex flex-wrap items-end justify-between gap-4 sm:mb-12', center && 'flex-col items-center text-center')}>
            <div className={cn('max-w-2xl', center && 'mx-auto')}>
              {eyebrow && <p className="text-micro uppercase text-flame-600">{eyebrow}</p>}
              {title && <h2 className="mt-1.5 font-display text-display-lg text-ink-950">{title}</h2>}
              {lede && <p className="mt-3 text-body-lg text-ink-600">{lede}</p>}
            </div>
            {action}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- Feature grid */

export type Feature = { icon: LucideIcon; title: ReactNode; text?: ReactNode; meta?: ReactNode };

/** Icon cards. The icon tile tips and fills on hover, like the trust strip. */
export function FeatureGrid({ items, cols = 3, className }: { items: Feature[]; cols?: 2 | 3 | 4; className?: string }) {
  return (
    <ul
      className={cn(
        'grid gap-4 sm:grid-cols-2 lg:gap-5',
        cols === 3 && 'lg:grid-cols-3',
        cols === 4 && 'lg:grid-cols-4',
        className,
      )}
    >
      {items.map(({ icon: Icon, title, text, meta }, i) => (
        <li
          key={i}
          className="group/feat flex flex-col rounded-card bg-white p-6 shadow-e1 ring-1 ring-ink-100 transition-[transform,box-shadow] duration-slow ease-out-expo hover:-translate-y-1 hover:shadow-e3 sm:p-7"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-brand-50 text-brand-700 transition-[transform,background-color,color] duration-slow ease-spring group-hover/feat:-rotate-6 group-hover/feat:scale-110 group-hover/feat:bg-brand-700 group-hover/feat:text-white">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-5 font-display text-title text-ink-950">{title}</h3>
          {text && <p className="mt-2 text-body text-ink-600">{text}</p>}
          {meta && <div className="mt-auto pt-5">{meta}</div>}
        </li>
      ))}
    </ul>
  );
}

/* --------------------------------------------------------------- Timeline */

/** Numbered steps: a row of cards on desktop, a vertical rail on phones. */
export function StepTimeline({ steps }: { steps: { title: ReactNode; text?: ReactNode }[] }) {
  return (
    <ol className={cn('relative grid gap-6 lg:gap-5', steps.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
      {/* Connector: vertical on phones, horizontal on desktop. */}
      <span aria-hidden="true" className="absolute bottom-6 left-5 top-6 w-px bg-ink-200 lg:hidden" />
      <span aria-hidden="true" className="absolute left-6 right-6 top-5 hidden h-px bg-ink-200 lg:block" />
      {steps.map((s, i) => (
        <li key={i} className="relative flex gap-5 lg:flex-col lg:gap-0">
          <span className="ds-tabular relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-small font-bold text-white shadow-[0_0_0_6px_white]">
            {i + 1}
          </span>
          <div className="min-w-0 pt-1.5 lg:pt-5">
            <h3 className="font-display text-title text-ink-950">{s.title}</h3>
            {s.text && <p className="mt-1.5 text-body text-ink-600">{s.text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* -------------------------------------------------------------------- FAQ */

export function FaqSection({
  items,
  title = 'Frequently asked questions',
  lede,
  aside,
  tone = 'white',
}: {
  items: { q: string; a: ReactNode }[];
  title?: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
  tone?: 'white' | 'tint';
}) {
  return (
    <section className={cn('py-16 sm:py-24', tone === 'tint' ? 'bg-ink-25' : 'bg-white')}>
      <div className="container grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <p className="text-micro uppercase text-flame-600">Got questions?</p>
          <h2 className="mt-1.5 font-display text-display-lg text-ink-950">{title}</h2>
          {lede && <p className="mt-3 max-w-md text-body-lg text-ink-600">{lede}</p>}
          {aside && <div className="mt-8">{aside}</div>}
        </div>
        <Accordion items={items.map((f, i) => ({ value: `faq-${i}`, title: f.q, content: f.a }))} />
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- CTA band */

/** The closing call to action every marketing page ends on. */
export function CtaBand({
  eyebrow,
  title,
  lede,
  actions,
  tone = 'navy',
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  actions: ReactNode;
  tone?: 'navy' | 'flame';
}) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="container">
        <div
          className={cn(
            'relative isolate overflow-hidden rounded-sheet px-6 py-12 text-white sm:px-12 sm:py-16',
            tone === 'navy' ? 'bg-brand-950' : 'bg-gradient-to-br from-flame-500 to-flame-700',
          )}
        >
          <svg className="absolute inset-0 -z-10 h-full w-full opacity-[0.1]" aria-hidden="true">
            <defs>
              <pattern id={`cta-dots-${tone}`} width="28" height="28" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="white" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#cta-dots-${tone})`} />
          </svg>
          <div
            className={cn(
              'absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full blur-[90px]',
              tone === 'navy' ? 'bg-flame-600/35' : 'bg-white/25',
            )}
            aria-hidden="true"
          />
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              {eyebrow && <p className={cn('text-micro uppercase', tone === 'navy' ? 'text-flame-300' : 'text-flame-100')}>{eyebrow}</p>}
              <h2 className="mt-1.5 font-display text-display-lg">{title}</h2>
              {lede && <p className={cn('mt-3 text-body-lg', tone === 'navy' ? 'text-brand-100' : 'text-flame-50')}>{lede}</p>}
            </div>
            <div className="flex flex-wrap gap-3 lg:shrink-0">{actions}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
