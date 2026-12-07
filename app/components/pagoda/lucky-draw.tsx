import { ArrowRight, Check, Gift, Mail, PackageCheck, Sparkles, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '~/components/ds';
import { Prose } from '~/components/pagoda/page';
import { cn } from '~/lib/utils';
import { LUCKY_DRAW_PATH, type GiftCombo } from '~/utils/lucky-draw';

/* ---------------------------------------------------------- Decoration */

/** Static confetti for the hero: a few brand-coloured shapes, purely decorative. */
const confetti: { left: string; top: string; size: number; shape: 'dot' | 'square' | 'bar'; tone: string; rotate: number }[] = [
  { left: '4%', top: '18%', size: 10, shape: 'dot', tone: 'bg-flame-400', rotate: 0 },
  { left: '12%', top: '78%', size: 8, shape: 'square', tone: 'bg-brand-300', rotate: 24 },
  { left: '22%', top: '8%', size: 14, shape: 'bar', tone: 'bg-warning-500', rotate: -32 },
  { left: '34%', top: '88%', size: 9, shape: 'dot', tone: 'bg-success-500', rotate: 0 },
  { left: '46%', top: '14%', size: 7, shape: 'square', tone: 'bg-flame-300', rotate: 45 },
  { left: '56%', top: '72%', size: 12, shape: 'bar', tone: 'bg-brand-300', rotate: 18 },
  { left: '66%', top: '6%', size: 10, shape: 'dot', tone: 'bg-warning-500', rotate: 0 },
  { left: '78%', top: '84%', size: 8, shape: 'square', tone: 'bg-flame-400', rotate: 12 },
  { left: '88%', top: '20%', size: 14, shape: 'bar', tone: 'bg-success-500', rotate: 40 },
  { left: '95%', top: '60%', size: 9, shape: 'dot', tone: 'bg-brand-300', rotate: 0 },
];

function Confetti({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      {confetti.map((c, i) => (
        <span
          key={i}
          className={cn('absolute opacity-70', c.tone, c.shape === 'dot' ? 'rounded-full' : 'rounded-[2px]')}
          style={{
            left: c.left,
            top: c.top,
            width: c.shape === 'bar' ? c.size * 0.4 : c.size,
            height: c.size,
            transform: `rotate(${c.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

/** A wrapped present with a bow, drawn in the brand colours. */
export function GiftArt({ className, tone = 'flame' }: { className?: string; tone?: 'flame' | 'brand' }) {
  const body = tone === 'flame' ? 'fill-flame-500' : 'fill-brand-600';
  const lid = tone === 'flame' ? 'fill-flame-400' : 'fill-brand-500';
  const ribbon = tone === 'flame' ? 'fill-white' : 'fill-flame-400';
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <ellipse cx="80" cy="146" rx="54" ry="6" className="fill-black/15" />
      <rect x="32" y="74" width="96" height="68" rx="10" className={body} />
      <rect x="32" y="74" width="96" height="12" className="fill-black/10" />
      <rect x="25" y="58" width="110" height="22" rx="8" className={lid} />
      <rect x="72" y="58" width="16" height="84" className={ribbon} />
      <path d="M80 58c-14-24-38-22-32-6 3 7 16 8 32 6z" className={ribbon} />
      <path d="M80 58c14-24 38-22 32-6-3 7-16 8-32 6z" className={ribbon} />
      <path d="M76 60l-12 18M84 60l12 18" strokeWidth="6" strokeLinecap="round" className={tone === 'flame' ? 'stroke-white' : 'stroke-flame-400'} />
      <circle cx="80" cy="58" r="7" className="fill-flame-100" />
    </svg>
  );
}

/* ------------------------------------------------------------------ Hero */

/**
 * The campaign hero. Anyone can open the page, so it never shows the voucher
 * code: the winner gets it by email and types it in step 1.
 */
export function LuckyDrawHero({ onRedeem }: { onRedeem: () => void }) {
  return (
    <section className="relative overflow-hidden bg-brand-900 text-white">
      {/* Below lg the text spans the hero and the dots would land on the heading. */}
      <Confetti className="hidden lg:block" />
      <div className="container relative grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20">
        <div className="min-w-0 animate-rise">
          <p className="inline-flex max-w-full items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-micro uppercase tracking-[0.12em] text-brand-100 ring-1 ring-white/15">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-flame-300" aria-hidden="true" />
            <span className="truncate">Dhyantada Sydney • Lucky Draw Special</span>
          </p>
          <h1 className="mt-5 font-display text-display-2xl text-flame-300">Your Special Gift Awaits</h1>
          <p className="mt-4 max-w-xl text-body-lg text-brand-100">
            Choose one of our three exclusive gift combos worth approximately A$200 and send your gift to someone special in Nepal.
          </p>
          <div className="mt-8">
            <Button type="button" variant="flame" size="lg" onClick={onRedeem} leadingIcon={<Gift className="h-5 w-5" />}>
              Redeem Your Gift
            </Button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-small text-brand-100">
            <li className="flex items-center gap-2">
              <PackageCheck className="h-4 w-4 text-flame-300" aria-hidden="true" />3 gift combos to choose from
            </li>
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-flame-300" aria-hidden="true" />
              Free delivery anywhere in Nepal
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-flame-300" aria-hidden="true" />
              Nothing to pay
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-flame-300" aria-hidden="true" />
              Voucher code sent to the winner by email
            </li>
          </ul>
        </div>
        <div className="relative mx-auto flex w-full max-w-md animate-rise justify-center [animation-delay:120ms]">
          <span aria-hidden="true" className="absolute inset-x-8 top-1/2 h-40 -translate-y-1/2 rounded-full bg-flame-500/25 blur-3xl lg:h-56" />
          <GiftArt className="relative h-36 w-36 drop-shadow-xl sm:h-48 sm:w-48 lg:h-72 lg:w-72" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Home tile */

/**
 * The campaign in the homepage's big hero tile, one tap from the page. Every
 * shopper sees it, signed in or not, so it invites rather than congratulates,
 * and the voucher code stays on the campaign page.
 */
export function LuckyDrawHomeTile() {
  return (
    <Link
      to={LUCKY_DRAW_PATH}
      prefetch="intent"
      className="group/gift relative col-span-2 flex flex-col overflow-hidden rounded-card bg-brand-900 p-4 text-white focus-visible:outline-none focus-visible:shadow-focus sm:p-8 lg:row-span-2 lg:min-h-[520px] lg:flex-row lg:items-center lg:gap-10 lg:p-10"
    >
      {/* Below lg the text spans the tile and the dots would sit behind it. */}
      <Confetti className="hidden lg:block" />
      <div className="relative order-2 min-w-0 lg:order-1 lg:flex-1">
        {/* Tighter on phones so the whole label fits inside the tile's padding. */}
        <p className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-micro uppercase tracking-[0.04em] text-brand-100 ring-1 ring-white/15 sm:gap-2 sm:px-3.5 sm:tracking-[0.12em]">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-flame-300" aria-hidden="true" />
          <span className="truncate">Dhyantada Sydney • Lucky Draw</span>
        </p>
        <h2 className="mt-4 font-display text-display-lg lg:text-display-xl">
          You might be our <span className="whitespace-nowrap text-flame-300">lucky winner</span>
        </h2>
        <p className="mt-3 max-w-lg text-body text-brand-100 sm:text-body-lg">
          Everyone who registered at Dhyantada Sydney went into our lucky draw. The winner gets a gift combo worth about A$200, delivered free to someone special in Nepal.
        </p>
        <span className="mt-6 inline-flex h-[52px] w-fit items-center gap-2 rounded-[12px] bg-flame-600 px-6 text-body-lg font-semibold text-white shadow-e1 transition-colors duration-base group-hover/gift:bg-flame-700 lg:mt-8">
          <Gift className="h-5 w-5" aria-hidden="true" />
          Redeem Your Gift
          <ArrowRight className="h-4 w-4 transition-transform duration-base group-hover/gift:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
      <div className="relative order-1 mb-4 flex justify-center lg:order-2 lg:mb-0 lg:w-[38%]">
        <span aria-hidden="true" className="absolute inset-x-8 top-1/2 h-32 -translate-y-1/2 rounded-full bg-flame-500/25 blur-3xl lg:h-48" />
        <GiftArt className="relative h-28 w-28 drop-shadow-xl transition-transform duration-slower ease-out-expo group-hover/gift:-rotate-3 group-hover/gift:scale-105 sm:h-36 sm:w-36 lg:h-60 lg:w-60" />
      </div>
    </Link>
  );
}

/* ----------------------------------------------------------------- Steps */

export function StepHeading({ n, title, lede, done }: { n: number; title: ReactNode; lede?: ReactNode; done?: boolean }) {
  return (
    <div className="flex items-start gap-4">
      <span
        className={cn(
          'ds-tabular flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-small font-bold transition-colors duration-slow',
          done ? 'bg-success-600 text-white' : 'bg-brand-700 text-white',
        )}
      >
        {done ? <Check className="h-4 w-4 animate-pop" strokeWidth={3} /> : n}
      </span>
      <div className="min-w-0 pt-0.5">
        <h2 className="font-display text-title-lg text-ink-950">{title}</h2>
        {lede && <p className="mt-1 text-body text-ink-600">{lede}</p>}
      </div>
    </div>
  );
}

/** The four-step journey, so the winner knows what comes after this page. */
export function JourneySteps() {
  const steps = ['Enter your voucher', 'Choose one combo', 'Add the recipient in Nepal', 'Review and confirm'];
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-3 rounded-card bg-white px-4 py-3 shadow-e1 ring-1 ring-ink-100">
          <span className="ds-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-flame-50 text-small font-bold text-flame-700">{i + 1}</span>
          <span className="text-small font-medium text-ink-800">{s}</span>
        </li>
      ))}
    </ol>
  );
}

/* ----------------------------------------------------------- Combo card */

const comboProse =
  'text-body text-ink-700 [&_li]:mt-1 [&_ol]:mt-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-2 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_strong]:text-ink-950 [&>*:first-child]:mt-0';

export function ComboCard({
  combo,
  index,
  selected,
  onSelect,
}: {
  combo: GiftCombo;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <article
      className={cn(
        'relative flex h-full flex-col overflow-hidden rounded-card bg-white transition-[box-shadow,transform] duration-base ease-out-expo',
        selected ? '-translate-y-0.5 shadow-e3 ring-2 ring-brand-700' : 'shadow-e1 ring-1 ring-ink-100 hover:shadow-e2',
        !combo.available && 'opacity-70',
      )}
    >
      <div className="relative aspect-[4/3] bg-sand-50">
        {combo.image ? (
          <img
            src={`${combo.image}?preset=medium&format=webp`}
            alt={combo.name}
            className="h-full w-full object-contain p-4 mix-blend-multiply"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2">
            <GiftArt tone={index % 2 ? 'brand' : 'flame'} className="h-24 w-24" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-micro uppercase text-ink-700 shadow-e1">Combo {index + 1}</span>
        {selected && (
          <span className="absolute right-3 top-3 flex h-8 w-8 animate-pop items-center justify-center rounded-full bg-brand-700 text-white shadow-e2">
            <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-title text-ink-950">{combo.name}</h3>
        <p className="mt-2">
          <span className="inline-flex items-center rounded-full bg-flame-50 px-2.5 py-1 text-small font-semibold text-flame-700 ring-1 ring-flame-100">
            Approx. {combo.value}
          </span>
        </p>
        <p className="mt-4 text-micro uppercase text-ink-500">What&rsquo;s inside</p>
        <Prose html={combo.description || '<p>Contents to be confirmed.</p>'} className={cn('mt-1.5', comboProse)} />
        <div className="mt-auto pt-5">
          <Button
            type="button"
            size="lg"
            block
            variant={selected ? 'primary' : 'outline'}
            aria-pressed={selected}
            disabled={!combo.available}
            onClick={onSelect}
            leadingIcon={selected ? <Check className="h-4 w-4" strokeWidth={3} /> : undefined}
          >
            {!combo.available ? 'Currently unavailable' : selected ? 'Selected' : 'Select This Combo'}
          </Button>
        </div>
      </div>
    </article>
  );
}
