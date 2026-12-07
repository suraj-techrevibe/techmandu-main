import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Accordion } from '~/components/ds';
import { cn } from '~/lib/utils';

/* ------------------------------------------------------------------- Hero */

/**
 * The hero for marketing pages: a flat navy band with a big title, an
 * optional lede and actions, and an optional aside (image, card, stats).
 * `pill` and `eyebrow` are accepted for older callers but not shown.
 */
export function MarketingHero({
  title,
  lede,
  actions,
  aside,
  footnote,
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
    <section className="bg-brand-900 text-white">
      <div className={cn('container grid items-center gap-10 py-12 sm:py-16', aside && 'lg:grid-cols-[1.1fr_1fr] lg:gap-14')}>
        <div className="min-w-0">
          <h1 className="font-display text-display-2xl">{title}</h1>
          {lede && <p className="mt-5 max-w-xl text-body-lg text-brand-100">{lede}</p>}
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
          {footnote && <div className="mt-10 max-w-lg border-t border-white/15 pt-5">{footnote}</div>}
        </div>
        {aside && <div className="min-w-0">{aside}</div>}
      </div>
    </section>
  );
}

/** Outline button styling that reads on the navy hero. */
export const onNavyOutline = 'border-white/20 bg-white/5 text-white shadow-none hover:border-white/40 hover:bg-white/10';

/** Kept for older callers: renders the words as they are. */
export function Underlined({ children }: { children: ReactNode }) {
  return <>{children}</>;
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
    <section id={id} className={cn('py-14 sm:py-20', tone === 'tint' ? 'bg-sand-50' : 'bg-white', className)}>
      <div className="container">
        {title && (
          <div className={cn('mb-10 flex flex-wrap items-end justify-between gap-4 sm:mb-12', center && 'flex-col items-center text-center')}>
            <div className={cn('max-w-2xl', center && 'mx-auto')}>
              <h2 className="font-display text-display-lg text-ink-950">{title}</h2>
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

/** Plain bordered cards: an icon, a title and a line or two. */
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
          className="flex flex-col rounded-card border border-ink-200 bg-white p-5 sm:p-6"
        >
          <Icon className="h-6 w-6 text-flame-600" aria-hidden="true" />
          <h3 className="mt-4 text-title text-ink-950">{title}</h3>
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
    <section className={cn('py-14 sm:py-20', tone === 'tint' ? 'bg-sand-50' : 'bg-white')}>
      <div className="container grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h2 className="font-display text-display-lg text-ink-950">{title}</h2>
          {lede && <p className="mt-3 max-w-md text-body-lg text-ink-600">{lede}</p>}
          {aside && <div className="mt-8">{aside}</div>}
        </div>
        <Accordion items={items.map((f, i) => ({ value: `faq-${i}`, title: f.q, content: f.a }))} />
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- CTA band */

/** The closing call to action every marketing page ends on: a flat colour block. */
export function CtaBand({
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
    <section className="bg-white py-14 sm:py-16">
      <div className="container">
        <div
          className={cn(
            'flex flex-col gap-6 rounded-card px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between',
            tone === 'navy' ? 'bg-brand-900' : 'bg-flame-500',
          )}
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-display-lg">{title}</h2>
            {lede && <p className={cn('mt-2 text-body-lg', tone === 'navy' ? 'text-brand-100' : 'text-white/90')}>{lede}</p>}
          </div>
          <div className="flex flex-wrap gap-3 lg:shrink-0">{actions}</div>
        </div>
      </div>
    </section>
  );
}
