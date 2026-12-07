import {
  ArrowRight,
  Bike,
  CreditCard,
  Heart,
  PackageSearch,
  ShoppingBag,
  Smartphone,
  Store,
  Truck,
  Wallet,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { LinksFunction, MetaFunction } from 'react-router';
import { useLoaderData } from 'react-router';
import { toast } from 'sonner';
import {
  Accordion,
  AddToCartButton,
  Alert,
  Badge,
  Breadcrumbs,
  Button,
  CartIndicator,
  Checkbox,
  Chip,
  CircuitDivider,
  EmptyState,
  Input,
  Kbd,
  PagodaLoader,
  Price,
  ProductCard,
  ProductCardSkeleton,
  QuantityStepper,
  RadioCards,
  Rating,
  SearchTrigger,
  SegmentedControl,
  SelectMenu,
  Sheet,
  Spinner,
  StockIndicator,
  Stepper,
  Switch,
  Tabs,
  Textarea,
  Tooltip,
  WishlistButton,
  formatMoney,
  type CardProduct,
} from '~/components/ds';
import { vendureApiUrl } from '~/env.server';
import { cn } from '~/lib/utils';

export const meta: MetaFunction = () => [
  { title: 'Pagoda — TechMandu design system' },
  { name: 'robots', content: 'noindex, nofollow' },
];

export const links: LinksFunction = () => [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap',
  },
];

/** A few real products so the specimens show real photos and prices. */
export async function loader() {
  const query = `{ products(options: { take: 8 }) { items { name slug
    assets { preview } facetValues { name facet { code } }
    variants { priceWithTax currencyCode stockLevel } } } }`;
  try {
    const res = await fetch(vendureApiUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(5000),
    });
    const json = await res.json();
    const items = json?.data?.products?.items ?? [];
    const demo: { rating: number; reviews: number; stock: number; badge?: CardProduct['badge']; sale?: number }[] = [
      { rating: 4.8, reviews: 1284, stock: 24, badge: { tone: 'new', label: 'New' } },
      { rating: 4.6, reviews: 312, stock: 3, sale: 0.18 },
      { rating: 4.3, reviews: 89, stock: 12, badge: { tone: 'hot', label: 'Bestseller' } },
      { rating: 4.9, reviews: 2041, stock: 0 },
    ];
    const products: CardProduct[] = items.slice(0, 4).map((p: any, i: number) => {
      const v = p.variants?.[0];
      const d = demo[i % demo.length];
      const price = v?.priceWithTax ?? 0;
      return {
        name: p.name,
        brand: p.facetValues?.find((f: any) => f.facet?.code === 'brand')?.name,
        images: (p.assets ?? []).map((a: any) => `${a.preview}?preset=medium&format=webp`),
        price,
        compareAt: d.sale ? Math.round(price / (1 - d.sale) / 100) * 100 : undefined,
        currency: v?.currencyCode ?? 'NPR',
        rating: d.rating,
        reviews: d.reviews,
        stock: d.stock,
        badge: d.sale ? { tone: 'sale', label: 'Sale' } : d.badge,
        href: `/products/${p.slug}`,
      };
    });
    return { products };
  } catch {
    return { products: [] as CardProduct[] };
  }
}

/* ------------------------------------------------------------ Page layout */

const sections = [
  ['principles', 'Principles'],
  ['color', 'Color'],
  ['type', 'Typography'],
  ['space', 'Space & shape'],
  ['elevation', 'Elevation'],
  ['motion', 'Motion'],
  ['buttons', 'Buttons'],
  ['forms', 'Form fields'],
  ['selection', 'Selection'],
  ['commerce', 'Commerce'],
  ['cards', 'Product card'],
  ['navigation', 'Navigation'],
  ['overlays', 'Overlays'],
  ['feedback', 'Feedback'],
  ['patterns', 'Patterns'],
] as const;

function Section({ id, eyebrow, title, intro, children }: { id: string; eyebrow: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-[220px] border-t border-ink-100 py-16 first:border-t-0 first:pt-0">
      <p className="text-micro uppercase text-flame-600">{eyebrow}</p>
      <h2 className="mt-2 font-display text-display-lg text-ink-950">{title}</h2>
      {intro && <p className="mt-3 max-w-2xl text-body-lg text-ink-600">{intro}</p>}
      <div className="mt-10 space-y-10">{children}</div>
    </section>
  );
}

function Specimen({ title, note, children, className }: { title: string; note?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-title text-ink-900">{title}</h3>
        {note && <p className="text-small text-ink-500">{note}</p>}
      </div>
      <div className={cn('rounded-card border border-ink-100 bg-white p-6 shadow-e1 sm:p-8', className)}>{children}</div>
    </div>
  );
}

function Rules({ items }: { items: { do: string; dont: string }[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((r) => (
        <div key={r.do} className="grid gap-2 rounded-card bg-ink-50 p-4 text-small">
          <p className="flex gap-2 text-ink-800"><span className="font-bold text-success-600">Do</span>{r.do}</p>
          <p className="flex gap-2 text-ink-600"><span className="font-bold text-danger-600">Don't</span>{r.dont}</p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ Data */

const palette = {
  brand: { name: 'Brand · Himalayan navy', note: 'From the logo. Primary actions, links, selection.', steps: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'], key: '700' },
  flame: { name: 'Flame · Pagoda orange', note: 'Energy and urgency: sale, promos, highlights. 600 for text and fills (AA).', steps: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'], key: '500' },
  ink: { name: 'Ink · Neutrals', note: 'Cool greys tinted toward the navy so they never look muddy beside it.', steps: ['25', '50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'], key: '950' },
} as const;

const swatchClass: Record<string, string> = {
  'brand-50': 'bg-brand-50', 'brand-100': 'bg-brand-100', 'brand-200': 'bg-brand-200', 'brand-300': 'bg-brand-300', 'brand-400': 'bg-brand-400', 'brand-500': 'bg-brand-500', 'brand-600': 'bg-brand-600', 'brand-700': 'bg-brand-700', 'brand-800': 'bg-brand-800', 'brand-900': 'bg-brand-900', 'brand-950': 'bg-brand-950',
  'flame-50': 'bg-flame-50', 'flame-100': 'bg-flame-100', 'flame-200': 'bg-flame-200', 'flame-300': 'bg-flame-300', 'flame-400': 'bg-flame-400', 'flame-500': 'bg-flame-500', 'flame-600': 'bg-flame-600', 'flame-700': 'bg-flame-700', 'flame-800': 'bg-flame-800', 'flame-900': 'bg-flame-900', 'flame-950': 'bg-flame-950',
  'ink-25': 'bg-ink-25', 'ink-50': 'bg-ink-50', 'ink-100': 'bg-ink-100', 'ink-200': 'bg-ink-200', 'ink-300': 'bg-ink-300', 'ink-400': 'bg-ink-400', 'ink-500': 'bg-ink-500', 'ink-600': 'bg-ink-600', 'ink-700': 'bg-ink-700', 'ink-800': 'bg-ink-800', 'ink-900': 'bg-ink-900', 'ink-950': 'bg-ink-950',
};

const easings = [
  { name: 'out-expo', css: 'cubic-bezier(0.16, 1, 0.3, 1)', use: 'Default. Things arrive fast and settle softly: sheets, menus, content.', cls: 'ease-out-expo' },
  { name: 'spring', css: 'cubic-bezier(0.34, 1.56, 0.64, 1)', use: 'Small playful objects: toggles, badges, the heart.', cls: 'ease-spring' },
  { name: 'in-out-quart', css: 'cubic-bezier(0.76, 0, 0.24, 1)', use: 'Progress that travels: stepper fill, loaders.', cls: 'ease-in-out-quart' },
];

const durations = [
  { token: 'fast', ms: 120, use: 'Press, hover, colour' },
  { token: 'base', ms: 200, use: 'Small state changes' },
  { token: 'slow', ms: 320, use: 'Thumbs, tabs, reveals' },
  { token: 'slower', ms: 500, use: 'Image swaps, large travel' },
];

/* ------------------------------------------------------------------ Page */

export default function DesignSystem() {
  const { products } = useLoaderData<typeof loader>();
  const [qty, setQty] = useState(1);
  const [cartCount, setCartCount] = useState(2);
  const [saved, setSaved] = useState(false);
  const [chips, setChips] = useState<string[]>(['Apple']);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [currency, setCurrency] = useState<'NPR' | 'USD' | 'AUD'>('NPR');
  const [email, setEmail] = useState('ram@');
  const [search, setSearch] = useState('iPhone 15');
  const [notes, setNotes] = useState('Please call before delivery.');
  const [delivery, setDelivery] = useState('valley');
  const [sort, setSort] = useState('relevance');
  const [sheet, setSheet] = useState(false);
  const [step, setStep] = useState(1);
  const [motionKey, setMotionKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const demoProduct = products[0];

  return (
    <div className="font-text text-ink-900 antialiased">
      {/* Hero */}
      <header className="relative overflow-hidden border-b border-ink-100 bg-brand-950 text-white">
        <svg className="absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden="true">
          <defs>
            <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M32 0H0v32" fill="none" stroke="white" strokeWidth="1" />
              <circle cx="0" cy="0" r="1.5" fill="white" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        <div className="container relative py-16 sm:py-24">
          <div className="flex items-center gap-3">
            <PagodaLoader className="[&_svg]:h-10 [&_svg]:w-10" />
            <Badge tone="hot" size="sm">v0.1 draft</Badge>
          </div>
          <h1 className="mt-6 max-w-3xl font-display text-display-2xl">
            Pagoda<span className="text-flame-500">.</span>
            <br />
            <span className="text-brand-200">TechMandu's design system.</span>
          </h1>
          <p className="mt-5 max-w-xl text-body-lg text-brand-100">
            Kathmandu's tiers, wired like a circuit. Tokens, components and micro-interactions for a store that feels fast, honest and
            unmistakably local.
          </p>
          <CircuitDivider className="mt-10 max-w-md [&_.stroke-ink-200]:stroke-white/20" />
        </div>
      </header>

      <div className="container grid grid-cols-1 gap-12 py-12 lg:grid-cols-[200px_minmax(0,1fr)]">
        {/* Section nav */}
        <nav aria-label="Sections" className="min-w-0 lg:sticky lg:top-[216px] lg:self-start">
          <ul className="flex gap-1 overflow-x-auto pb-2 [scrollbar-width:none] lg:flex-col lg:overflow-visible">
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="block whitespace-nowrap rounded-control px-3 py-2 text-small font-medium text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-950">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0">
          {/* Principles */}
          <Section id="principles" eyebrow="Foundations" title="Principles" intro="Six rules that settle arguments before they start.">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[
                ['Fast is a feeling', 'Acknowledge every tap within 100ms: press states, optimistic counts, skeletons that match the final layout. Real speed matters, perceived speed sells.'],
                ['Honest commerce', 'Real stock, real prices, total cost before checkout. No fake timers, no hidden fees, no dark patterns. Trust is the conversion strategy.'],
                ['Calm by default, loud on purpose', 'Ink and white carry the page. Navy marks what you can do; flame is reserved for what is urgent or on sale. If everything shouts, nothing sells.'],
                ['Motion explains', 'Animation shows where things came from and what changed. Never decoration, always under 500ms, and switched off for people who ask.'],
                ['Thumbs first', 'Most of our shoppers are on phones. 44px targets, primary actions within reach, nothing that needs hover to work.'],
                ['Made in Kathmandu', 'NPR with Rs. and lakh grouping, eSewa/Khalti as first-class payments, delivery copy that names real places.'],
              ].map(([t, d], i) => (
                <div key={t} className="rounded-card border border-ink-100 bg-white p-5 shadow-e1">
                  <span className="ds-tabular font-display text-title text-flame-600">0{i + 1}</span>
                  <h3 className="mt-2 text-title text-ink-950">{t}</h3>
                  <p className="mt-1.5 text-small text-ink-600">{d}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Color */}
          <Section id="color" eyebrow="Foundations" title="Color" intro="Two brand hues from the logo, one neutral family tuned to them, and four semantic tones. Every text pairing passes WCAG AA.">
            {Object.entries(palette).map(([key, p]) => (
              <Specimen key={key} title={p.name} note={p.note} className="p-4 sm:p-4">
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
                  {p.steps.map((s) => (
                    <div key={s} className="space-y-1.5">
                      <div className={cn('h-14 rounded-[10px] ring-1 ring-inset ring-black/5', swatchClass[`${key}-${s}`], s === p.key && 'ring-2 ring-offset-2 ring-ink-900')} />
                      <p className="ds-tabular text-[11px] font-semibold text-ink-700">{s}</p>
                    </div>
                  ))}
                </div>
              </Specimen>
            ))}
            <Specimen title="Semantic" note="State, never decoration.">
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  ['Success', 'bg-success-500', 'Paid, delivered, in stock'],
                  ['Warning', 'bg-warning-500', 'Low stock, delays'],
                  ['Danger', 'bg-danger-500', 'Errors, destructive'],
                  ['Info', 'bg-brand-500', 'Neutral notices'],
                ].map(([n, c, u]) => (
                  <div key={n} className="flex items-center gap-3">
                    <span className={cn('h-10 w-10 rounded-full', c)} />
                    <div><p className="text-body font-semibold">{n}</p><p className="text-small text-ink-500">{u}</p></div>
                  </div>
                ))}
              </div>
            </Specimen>
            <Rules
              items={[
                { do: 'Use navy for the one primary action per view.', dont: 'Put white text on flame-500: it is 3.4:1 and fails AA. Use flame-600.' },
                { do: 'Keep 80% of any screen ink and white.', dont: 'Use flame for anything that is not urgent, new or on sale.' },
              ]}
            />
          </Section>

          {/* Type */}
          <Section id="type" eyebrow="Foundations" title="Typography" intro="Space Grotesk for display: technical, a little quirky, a nod to the wordmark. Inter for everything you read, with tabular figures so prices line up.">
            <Specimen title="Scale" note="Display sizes are fluid (clamp); reading sizes are fixed.">
              <div className="space-y-5">
                {[
                  ['display-2xl', 'font-display text-display-2xl', 'Every gadget, delivered.'],
                  ['display-xl', 'font-display text-display-xl', 'Big savings week'],
                  ['display-lg', 'font-display text-display-lg', 'Power banks'],
                  ['title-lg', 'text-title-lg', 'Order summary'],
                  ['title', 'text-title', 'Delivery details'],
                  ['body-lg', 'text-body-lg', 'Free delivery inside the valley on orders over Rs. 5,000.'],
                  ['body', 'text-body', 'Charge two devices at once with 20W USB-C Power Delivery.'],
                  ['small', 'text-small text-ink-600', 'Ships in 1–2 days from Kathmandu.'],
                  ['micro', 'text-micro uppercase text-ink-500', 'Bestseller'],
                ].map(([token, cls, sample]) => (
                  <div key={token} className="grid items-baseline gap-1 sm:grid-cols-[120px_1fr] sm:gap-6">
                    <code className="text-small text-ink-400">{token}</code>
                    <p className={cls}>{sample}</p>
                  </div>
                ))}
              </div>
            </Specimen>
            <Specimen title="Numbers" note="Prices use tabular figures and NPR lakh grouping.">
              <div className="flex flex-wrap items-end gap-8">
                <Price amount={12999900} compareAt={14999900} size="xl" />
                <div className="ds-tabular space-y-1 text-body">
                  <p>{formatMoney(115000000, 'NPR')}</p>
                  <p>{formatMoney(1150000, 'NPR')}</p>
                  <p>{formatMoney(7999, 'USD')}</p>
                </div>
              </div>
            </Specimen>
          </Section>

          {/* Space */}
          <Section id="space" eyebrow="Foundations" title="Space & shape" intro="A 4px grid. Radii grow with the size of the surface, so small controls stay crisp and big sheets feel soft.">
            <Specimen title="Spacing" note="Tailwind’s 4px scale; these are the steps we reach for.">
              <div className="flex flex-wrap items-end gap-4">
                {[1, 2, 3, 4, 6, 8, 12, 16, 24].map((n) => (
                  <div key={n} className="flex flex-col items-center gap-2">
                    <div className="rounded-[3px] bg-flame-200" style={{ width: n * 4, height: n * 4 }} />
                    <span className="ds-tabular text-[11px] text-ink-500">{n * 4}</span>
                  </div>
                ))}
              </div>
            </Specimen>
            <Specimen title="Radius">
              <div className="flex flex-wrap gap-6">
                {[
                  ['6px', 'Checkbox', 'rounded-[6px]'],
                  ['control · 10px', 'Buttons, inputs', 'rounded-control'],
                  ['card · 16px', 'Cards, panels', 'rounded-card'],
                  ['sheet · 24px', 'Sheets, modals', 'rounded-sheet'],
                  ['full', 'Chips, avatars', 'rounded-full'],
                ].map(([t, u, c]) => (
                  <div key={t} className="flex flex-col items-center gap-2 text-center">
                    <div className={cn('h-16 w-16 border-2 border-brand-700 bg-brand-50', c)} />
                    <p className="text-small font-semibold">{t}</p>
                    <p className="text-[11px] text-ink-500">{u}</p>
                  </div>
                ))}
              </div>
            </Specimen>
          </Section>

          {/* Elevation */}
          <Section id="elevation" eyebrow="Foundations" title="Elevation" intro="Four levels. Shadows are tinted with ink, never pure black, and grow softer as they grow larger.">
            <div className="grid gap-6 rounded-card bg-ink-50 p-8 sm:grid-cols-4">
              {[
                ['e1', 'shadow-e1', 'Resting cards, inputs'],
                ['e2', 'shadow-e2', 'Hovered cards, thumbs'],
                ['e3', 'shadow-e3', 'Menus, popovers'],
                ['e4', 'shadow-e4', 'Sheets, dialogs'],
              ].map(([t, c, u]) => (
                <div key={t} className={cn('flex h-28 flex-col justify-end rounded-card bg-white p-4', c)}>
                  <p className="font-display text-title">{t}</p>
                  <p className="text-small text-ink-500">{u}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Motion */}
          <Section id="motion" eyebrow="Foundations" title="Motion" intro="Three curves, four durations. Click to replay. With reduced motion on, state still changes; only the travel is removed.">
            <Specimen title="Easing" note={<button type="button" onClick={() => setMotionKey((k) => k + 1)} className="font-semibold text-brand-700 hover:underline">Replay ↻</button>}>
              <div className="space-y-6">
                {easings.map((e) => (
                  <div key={e.name} className="grid items-center gap-3 sm:grid-cols-[180px_1fr]">
                    <div>
                      <p className="text-body font-semibold">{e.name}</p>
                      <p className="text-small text-ink-500">{e.use}</p>
                    </div>
                    <div className="relative h-10 rounded-full bg-ink-50">
                      <span
                        key={motionKey}
                        className="absolute left-1 top-1 h-8 w-8 rounded-full bg-brand-700 shadow-e2"
                        style={{ animation: `ds-travel 900ms ${e.css} both` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <style>{`@keyframes ds-travel { from { left: 4px } to { left: calc(100% - 36px) } }`}</style>
            </Specimen>
            <Specimen title="Duration">
              <div className="grid gap-4 sm:grid-cols-4">
                {durations.map((d) => (
                  <div key={d.token} className="rounded-card bg-ink-50 p-4">
                    <p className="ds-tabular font-display text-title-lg text-ink-950">{d.ms}<span className="text-small text-ink-500">ms</span></p>
                    <p className="text-small font-semibold text-ink-800">{d.token}</p>
                    <p className="text-small text-ink-500">{d.use}</p>
                  </div>
                ))}
              </div>
            </Specimen>
            <Specimen title="Micro-interaction library" note="Each one answers “did that work?”">
              <div className="grid gap-x-8 gap-y-6 text-small sm:grid-cols-2">
                {[
                  ['Press', 'Buttons scale to 0.97 in 60ms and spring back.'],
                  ['Add to cart', 'Spinner → check drawn → “Added” for 1.6s; the header count pops.'],
                  ['Save', 'Heart pops and throws eight sparks. Removing is quiet.'],
                  ['Quantity', 'Digits roll the way you pressed; hitting stock limit shakes and says why.'],
                  ['Errors', 'Field shakes once, message rises in. Never a red wall on page load.'],
                  ['Low stock', 'A pulsing dot, only when the number is genuinely low.'],
                  ['Selection', 'Thumbs slide, checks draw, radios spring.'],
                  ['Loading', 'Skeletons match the final layout; the pagoda loader is for whole pages only.'],
                ].map(([t, d]) => (
                  <p key={t}><span className="font-semibold text-ink-900">{t}. </span><span className="text-ink-600">{d}</span></p>
                ))}
              </div>
            </Specimen>
          </Section>

          {/* Buttons */}
          <Section id="buttons" eyebrow="Components" title="Buttons" intro="One primary per view. Labels are verbs that say what happens: “Add to cart”, not “Submit”.">
            <Specimen title="Variants">
              <div className="flex flex-wrap items-center gap-3">
                <Button>Checkout</Button>
                <Button variant="flame" trailingIcon={<ArrowRight className="h-4 w-4" />}>Buy now</Button>
                <Button variant="secondary">Compare</Button>
                <Button variant="outline">View details</Button>
                <Button variant="ghost">Cancel</Button>
                <Button variant="danger">Remove</Button>
                <Button variant="link">Track order</Button>
              </div>
            </Specimen>
            <Specimen title="Sizes & states">
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Tooltip content="Save to wishlist">
                  <Button size="icon" variant="outline" aria-label="Save to wishlist"><Heart className="h-[18px] w-[18px]" /></Button>
                </Tooltip>
                <Button
                  loading={loading}
                  onClick={async () => { setLoading(true); await wait(1500); setLoading(false); toast.success('Order placed'); }}
                >
                  Place order
                </Button>
                <Button disabled>Disabled</Button>
              </div>
            </Specimen>
            <Rules items={[{ do: 'Keep the label visible while loading (spinner overlays, width stays).', dont: 'Disable a button without saying why nearby.' }]} />
          </Section>

          {/* Forms */}
          <Section id="forms" eyebrow="Components" title="Form fields" intro="Labels above, hints before errors, validation on blur, never on the first keystroke.">
            <Specimen title="Inputs" className="grid gap-6 sm:grid-cols-2">
              <Input label="Full name" placeholder="Ram Bahadur Thapa" hint="As it appears on your citizenship or ID." />
              <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={email.includes('.') ? undefined : 'Enter a full email, like ram@example.com'} />
              <Input label="Phone" leadingIcon={<Smartphone />} placeholder="98XXXXXXXX" success="We’ll text delivery updates here" defaultValue="9812345678" />
              <Input label="Password" type="password" defaultValue="hunter22" hint="At least 8 characters." />
              <Input label="Search" leadingIcon={<PackageSearch />} value={search} onChange={(e) => setSearch(e.target.value)} onClear={() => setSearch('')} />
              <Input label="Company" optional placeholder="For VAT invoices" />
              <Textarea label="Delivery note" optional showCount maxLength={120} value={notes} onChange={(e) => setNotes(e.target.value)} fieldClassName="sm:col-span-2" />
            </Specimen>
          </Section>

          {/* Selection */}
          <Section id="selection" eyebrow="Components" title="Selection" intro="Every control has a 44px hit area and a motion that confirms the change.">
            <div className="grid gap-6 lg:grid-cols-2">
              <Specimen title="Checkbox & switch" className="space-y-5">
                <Checkbox defaultChecked label="Same as shipping address" />
                <Checkbox label="Email me deals" description="One email a week, unsubscribe anytime." />
                <Switch defaultChecked label="Show prices with VAT" />
                <Switch label="Only in-stock items" />
              </Specimen>
              <Specimen title="Segmented & chips" className="space-y-5">
                <SegmentedControl label="Currency" value={currency} onChange={setCurrency} options={[{ value: 'NPR', label: 'Rs. NPR' }, { value: 'USD', label: '$ USD' }, { value: 'AUD', label: 'A$ AUD' }]} />
                <SegmentedControl label="View" value={view} onChange={setView} options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} className="max-w-[220px]" />
                <div className="flex flex-wrap gap-2">
                  {['Apple', 'Samsung', 'Anker', 'Xiaomi'].map((b, i) => (
                    <Chip key={b} count={[42, 38, 21, 17][i]} selected={chips.includes(b)} onToggle={() => setChips((c) => (c.includes(b) ? c.filter((x) => x !== b) : [...c, b]))}>
                      {b}
                    </Chip>
                  ))}
                </div>
              </Specimen>
            </div>
            <Specimen title="Select menu" note="Custom dropdown; replaces native selects in the chrome.">
              <div className="flex flex-wrap items-center gap-4">
                <SelectMenu
                  label="Sort by"
                  align="start"
                  value={sort}
                  onChange={setSort}
                  className="h-11 border border-ink-200 bg-white px-4 text-body text-ink-900 shadow-e1 hover:border-ink-300 data-[state=open]:bg-white"
                  options={[
                    { value: 'relevance', label: 'Most relevant' },
                    { value: 'price-asc', label: 'Price: low to high' },
                    { value: 'price-desc', label: 'Price: high to low' },
                    { value: 'newest', label: 'Newest first' },
                  ]}
                />
                <span className="text-small text-ink-500">Arrow keys, typeahead and Esc all work.</span>
              </div>
            </Specimen>
            <Specimen title="Radio cards" note="For choices with consequences (cost, time).">
              <RadioCards
                value={delivery}
                onValueChange={setDelivery}
                options={[
                  { value: 'valley', label: 'Inside Kathmandu Valley', description: 'Tomorrow, by 6pm', aside: 'Free', icon: <Bike className="h-5 w-5" /> },
                  { value: 'outside', label: 'Outside the valley', description: '2–4 days via courier', aside: 'Rs. 150', icon: <Truck className="h-5 w-5" /> },
                  { value: 'pickup', label: 'Store pickup', description: 'Ready in 2 hours, New Baneshwor', aside: 'Free', icon: <Store className="h-5 w-5" /> },
                ]}
              />
            </Specimen>
          </Section>

          {/* Commerce */}
          <Section id="commerce" eyebrow="Components" title="Commerce" intro="The pieces that move money. Each one is tuned to answer a shopper’s question at a glance.">
            <div className="grid gap-6 lg:grid-cols-2">
              <Specimen title="Price" className="space-y-4">
                <Price amount={1150000} size="lg" />
                <Price amount={949900} compareAt={1150000} size="lg" />
                <Price amount={7999} compareAt={9999} currency="USD" />
              </Specimen>
              <Specimen title="Rating, stock & badges" className="space-y-4">
                <Rating value={4.6} count={1284} size="md" />
                <div className="flex flex-col gap-2">
                  <StockIndicator quantity={24} />
                  <StockIndicator quantity={3} />
                  <StockIndicator quantity={0} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone="new">New</Badge>
                  <Badge tone="sale">−18%</Badge>
                  <Badge tone="hot">Bestseller</Badge>
                  <Badge tone="success">Free delivery</Badge>
                  <Badge tone="warning">Pre-order</Badge>
                  <Badge tone="outline">Refurbished</Badge>
                </div>
              </Specimen>
            </div>
            <Specimen title="Buying" note="Try them: max stock is 5.">
              <div className="grid items-start gap-6 sm:grid-cols-[auto_1fr_auto]">
                <QuantityStepper value={qty} onChange={setQty} max={5} />
                <AddToCartButton onAdd={async () => { await wait(800); setCartCount((c) => c + qty); }} />
                <div className="flex items-center gap-2">
                  <WishlistButton saved={saved} onToggle={() => setSaved((s) => !s)} />
                  <CartIndicator count={cartCount} />
                </div>
              </div>
            </Specimen>
          </Section>

          {/* Cards */}
          <Section id="cards" eyebrow="Components" title="Product card" intro="Hover (or focus) reveals the second photo and quick add. On touch, quick add is always there. The whole card is one link; buttons inside stay buttons.">
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
              {products.length > 0
                ? products.map((p) => <ProductCard key={p.name} product={p} onQuickAdd={async () => { await wait(700); setCartCount((c) => c + 1); }} />)
                : Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)}
            </div>
            <Specimen title="Loading skeleton" note="Same shape as the card, so nothing jumps when data lands.">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            </Specimen>
          </Section>

          {/* Navigation */}
          <Section id="navigation" eyebrow="Components" title="Navigation">
            <Specimen title="Search" note={<>Opens the command palette · <Kbd>⌘</Kbd> <Kbd>K</Kbd></>}>
              <SearchTrigger onClick={() => toast('Search palette opens here')} />
            </Specimen>
            <Specimen title="Breadcrumbs">
              <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Mobile accessories', href: '#' }, { label: 'Power banks', href: '#' }, { label: 'Anker 633 MagGo' }]} />
            </Specimen>
            <Specimen title="Tabs">
              <Tabs
                defaultValue="overview"
                tabs={[
                  { value: 'overview', label: 'Overview', content: <p className="text-body text-ink-600">Snap-on magnetic charging with a built-in kickstand. 10,000mAh, 20W USB-C.</p> },
                  { value: 'specs', label: 'Specifications', content: <p className="text-body text-ink-600">Capacity 10,000mAh · Output 20W PD · Weight 218g</p> },
                  { value: 'reviews', label: 'Reviews', count: 1284, content: <Rating value={4.6} count={1284} size="md" /> },
                ]}
              />
            </Specimen>
            <Specimen title="Accordion">
              <Accordion
                items={[
                  { value: 'a', title: 'How long does delivery take?', content: 'Inside the valley we deliver next day. Outside, 2–4 days by courier.' },
                  { value: 'b', title: 'Can I pay with eSewa or Khalti?', content: 'Yes, plus cards, Fonepay QR and cash on delivery inside the valley.' },
                  { value: 'c', title: 'What is your return policy?', content: '7 days, unopened, with the original receipt.' },
                ]}
              />
            </Specimen>
          </Section>

          {/* Overlays */}
          <Section id="overlays" eyebrow="Components" title="Overlays" intro="Sheets slide in from the edge they belong to; on phones, sheets come from the bottom where thumbs are.">
            <Specimen title="Cart sheet" className="flex flex-wrap gap-3">
              <Button onClick={() => setSheet(true)} leadingIcon={<ShoppingBag className="h-4 w-4" />}>Open cart</Button>
              <Button variant="outline" onClick={() => toast.success('Added to cart', { description: demoProduct?.name ?? 'Anker 633 MagGo' })}>Success toast</Button>
              <Button variant="outline" onClick={() => toast.error('Only 3 left in stock')}>Error toast</Button>
            </Specimen>
            <Sheet
              open={sheet}
              onOpenChange={setSheet}
              title="Your cart"
              description={`${qty} item${qty === 1 ? '' : 's'} · ships tomorrow`}
              footer={
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-body text-ink-600">Subtotal</span>
                    <Price amount={(demoProduct?.price ?? 1150000) * qty} size="lg" showSavings={false} />
                  </div>
                  <Button block size="lg" trailingIcon={<ArrowRight className="h-4 w-4" />}>Checkout</Button>
                  <p className="text-center text-small text-ink-500">Taxes included · free delivery in the valley</p>
                </div>
              }
            >
              {demoProduct ? (
                <div className="flex gap-4">
                  <div className="h-20 w-20 shrink-0 rounded-[12px] bg-ink-50 p-2">
                    <img src={demoProduct.images[0]} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="line-clamp-2 text-body font-medium">{demoProduct.name}</p>
                    <div className="flex items-center justify-between">
                      <QuantityStepper value={qty} onChange={setQty} max={5} size="sm" />
                      <Price amount={demoProduct.price * qty} showSavings={false} size="sm" />
                    </div>
                  </div>
                </div>
              ) : (
                <EmptyState icon={<ShoppingBag />} title="Your cart is empty">Find something you love.</EmptyState>
              )}
            </Sheet>
          </Section>

          {/* Feedback */}
          <Section id="feedback" eyebrow="Components" title="Feedback">
            <div className="grid gap-4 lg:grid-cols-2">
              <Alert tone="info" title="Dashain delivery schedule">Orders after Oct 8 ship on Oct 14.</Alert>
              <Alert tone="success" title="Payment received">Order #TM-20418 is confirmed.</Alert>
              <Alert tone="warning" title="Only 3 left" action={<Button size="sm" variant="outline">Reserve now</Button>}>Price may change when restocked.</Alert>
              <Alert tone="danger" title="Card declined">Try another card or pay with Khalti.</Alert>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <Specimen title="Empty state">
                <EmptyState icon={<Heart />} title="No saved items yet" action={<Button variant="outline">Browse bestsellers</Button>}>
                  Tap the heart on anything you like and it’ll wait for you here.
                </EmptyState>
              </Specimen>
              <Specimen title="Loading" className="flex flex-col items-center justify-center gap-8">
                <PagodaLoader />
                <div className="flex items-center gap-3 text-body text-ink-600"><Spinner className="h-5 w-5 text-brand-700" /> Checking stock…</div>
              </Specimen>
            </div>
          </Section>

          {/* Patterns */}
          <Section id="patterns" eyebrow="Patterns" title="Checkout progress" intro="Three steps, always visible. Completed steps are tappable to go back.">
            <Specimen title="Stepper" note={<span className="flex gap-2"><Button size="sm" variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))}>Back</Button><Button size="sm" onClick={() => setStep((s) => Math.min(3, s + 1))}>Next</Button></span>}>
              <Stepper steps={['Delivery', 'Payment', 'Review']} current={step} />
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {[
                  ['Khalti', <Wallet key="k" className="h-5 w-5" />],
                  ['eSewa', <Wallet key="e" className="h-5 w-5" />],
                  ['Card', <CreditCard key="c" className="h-5 w-5" />],
                ].map(([n, icon]) => (
                  <div key={n as string} className="flex items-center gap-3 rounded-card border border-ink-200 p-4 text-body font-semibold">{icon}{n}</div>
                ))}
              </div>
            </Specimen>
          </Section>

          <footer className="border-t border-ink-100 pt-10 text-small text-ink-500">
            <CircuitDivider className="mb-6 max-w-xs" />
            Pagoda v0.1 · draft for review. Components live in <code className="text-ink-800">app/components/ds</code>.
          </footer>
        </main>
      </div>
    </div>
  );
}
