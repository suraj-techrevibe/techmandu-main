import {
  ArrowRight,
  BadgePercent,
  Coins,
  Lock,
  MousePointerClick,
  ReceiptText,
  ShoppingBag,
  Tag,
  Truck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Link } from 'react-router';
import { Badge, Button, EmptyState } from '~/components/ds';
import { TechCoinTransactionType, type TechcoinTrasnsactionsQuery } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import { CtaBand, FeatureGrid, MarketingHero, Section, StepTimeline, onNavyOutline } from './kit';

type Transaction = TechcoinTrasnsactionsQuery['techcoinTrasnsactions'][number];

/* The coin rules, exactly as the old page stated them. */
const EARN = [
  { icon: ShoppingBag, title: 'Make a purchase', amount: '10 Tech Coins per Rs 5' },
  { icon: UserPlus, title: 'Create an account', amount: '25 Tech Coins' },
  { icon: MousePointerClick, title: 'Visit', amount: '25 points' },
  { icon: Users, title: 'Refer a friend', amount: '10 Tech Coins' },
];

const REWARDS = [
  { icon: Truck, title: 'Free shipping', cost: 1000 },
  { icon: Tag, title: '$5 discount', cost: 500 },
  { icon: BadgePercent, title: '10% discount', cost: 500 },
];

const fmt = (n: number) => new Intl.NumberFormat('en-IN').format(n);

/* ------------------------------------------------------------ Hero cards */

function CoinMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex items-center justify-center rounded-full bg-flame-500 text-white',
        className,
      )}
    >
      <Coins className="h-1/2 w-1/2" />
    </span>
  );
}

function BalanceCard({ balance }: { balance: number }) {
  return (
    <div className="mx-auto w-full max-w-[460px] rounded-card bg-white p-6 text-ink-900 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="text-body font-semibold text-ink-700">Your balance</p>
        <Badge tone="brand" size="sm">
          Tech Coins
        </Badge>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <CoinMark className="h-14 w-14 shrink-0" />
        <p className="min-w-0">
          <span className="ds-tabular block font-display text-display-xl text-ink-950">{fmt(balance)}</span>
          <span className="text-small text-ink-500">coins available</span>
        </p>
      </div>

      <ul className="mt-7 space-y-4 border-t border-ink-100 pt-6">
        {REWARDS.map((r) => {
          const pct = Math.min(100, Math.round((balance / r.cost) * 100));
          const ready = balance >= r.cost;
          return (
            <li key={r.title}>
              <div className="flex items-center justify-between gap-3 text-small">
                <span className="flex min-w-0 items-center gap-2 font-medium text-ink-900">
                  <r.icon className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <span className="truncate">{r.title}</span>
                </span>
                <span className={cn('ds-tabular shrink-0', ready ? 'font-semibold text-success-700' : 'text-ink-500')}>
                  {ready ? 'Unlocked' : `${fmt(r.cost - balance)} to go`}
                </span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-ink-100"
                role="progressbar"
                aria-label={`${r.title} progress`}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span
                  className={cn('block h-full rounded-full transition-[width] duration-slower ease-out-expo', ready ? 'bg-success-500' : 'bg-flame-500')}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function TeaserCard() {
  return (
    <div className="mx-auto w-full max-w-[460px] rounded-card bg-white p-6 text-ink-900 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="text-body font-semibold text-ink-700">Your balance</p>
        <Lock className="h-4 w-4 text-ink-400" aria-hidden="true" />
      </div>
      <div className="mt-4 flex items-center gap-4">
        <CoinMark className="h-14 w-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <span aria-hidden="true" className="block font-display text-display-xl text-ink-300">–</span>
          <span className="mt-2 block text-small text-ink-500">Sign in to see your coins</span>
        </div>
      </div>
      <div className="mt-6 rounded-card bg-flame-50 p-4">
        <p className="text-body font-semibold text-ink-950">25 Tech Coins for signing up</p>
        <p className="mt-0.5 text-small text-ink-600">Join Tech Coins and get rewarded while you shop.</p>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button asChild variant="flame" size="lg" block>
          <Link to="/sign-up">Create account</Link>
        </Button>
        <Button asChild variant="outline" size="lg" block>
          <Link to="/sign-in?redirectTo=/tech-coins">Sign in</Link>
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- Activity */

const typeMeta: Record<string, { label: string; tone: 'success' | 'warning' | 'neutral'; sign: string }> = {
  [TechCoinTransactionType.Earned]: { label: 'Earned', tone: 'success', sign: '+' },
  [TechCoinTransactionType.Redeemed]: { label: 'Redeemed', tone: 'warning', sign: '−' },
  [TechCoinTransactionType.Reverted]: { label: 'Reverted', tone: 'neutral', sign: '+' },
};

function Activity({ transactions }: { transactions: Transaction[] }) {
  return (
    <Section title="Recent coin activity" tone="tint">
      <div className="overflow-hidden rounded-card border border-ink-200 bg-white">
        {transactions.length ? (
          <ul className="divide-y divide-ink-100">
            {transactions.slice(0, 10).map((t) => {
              const m = typeMeta[t.type] ?? typeMeta[TechCoinTransactionType.Earned];
              return (
                <li key={t.id} className="flex items-center gap-4 px-5 py-4 sm:px-6">
                  <span
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                      m.tone === 'success' ? 'bg-success-50 text-success-700' : m.tone === 'warning' ? 'bg-flame-50 text-flame-600' : 'bg-ink-100 text-ink-600',
                    )}
                  >
                    {t.order ? <ReceiptText className="h-5 w-5" aria-hidden="true" /> : <Coins className="h-5 w-5" aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body font-medium text-ink-950">{t.description || m.label}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-small text-ink-500">
                      <Badge tone={m.tone} size="sm">
                        {m.label}
                      </Badge>
                      {t.order && (
                        <Link to={`/account/history/${t.order.code}`} className="font-medium text-brand-700 hover:underline">
                          Order {t.order.code}
                        </Link>
                      )}
                    </div>
                  </div>
                  <span
                    className={cn(
                      'ds-tabular shrink-0 text-title font-semibold',
                      m.sign === '+' ? 'text-success-700' : 'text-ink-900',
                    )}
                  >
                    {m.sign}
                    {fmt(Math.abs(t.points))}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            icon={<Coins />}
            title="No rewards yet"
            action={
              <Button asChild variant="primary">
                <Link to="/search">
                  Start shopping
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            }
          >
            Your first order starts the count. Coins you earn and spend will show up here.
          </EmptyState>
        )}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ Page */

export function TechCoinsPage({
  signedIn,
  balance,
  transactions,
}: {
  signedIn: boolean;
  balance: number;
  transactions: Transaction[];
}) {
  return (
    <div className="bg-white font-text text-ink-900 antialiased">
      <MarketingHero
        id="coins-grid"
        pill={{ tag: 'Earn', text: 'Loyalty & Rewards' }}
        title={
          <>
            Tech Coins
          </>
        }
        lede={
          signedIn
            ? `You have ${fmt(balance)} Tech Coins. Keep shopping to unlock free shipping and discounts.`
            : 'Earn coins on every order and spend them on free shipping or a discount. You get 25 coins for signing up.'
        }
        actions={
          signedIn ? (
            <>
              <Button asChild size="lg" variant="flame">
                <Link to="/search" prefetch="intent">
                  Shop and earn
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className={onNavyOutline}>
                <a href="#rewards">See rewards</a>
              </Button>
            </>
          ) : (
            <>
              <Button asChild size="lg" variant="flame">
                <Link to="/sign-up">
                  Sign up and get 25 coins
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className={onNavyOutline}>
                <a href="#earn">How it works</a>
              </Button>
            </>
          )
        }
        aside={signedIn ? <BalanceCard balance={balance} /> : <TeaserCard />}
      />

      {signedIn && <Activity transactions={transactions} />}

      <Section id="earn" title="Ways to earn">
        <FeatureGrid
          cols={4}
          items={EARN.map((e) => ({
            icon: e.icon,
            title: e.title,
            meta: (
              <span className="ds-tabular inline-flex items-center gap-1.5 rounded-full bg-flame-50 px-3 py-1 text-small font-semibold text-flame-600">
                <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                {e.amount}
              </span>
            ),
          }))}
        />
      </Section>

      <Section id="rewards" title="Spend your coins" tone="tint">
        <ul className="grid gap-4 sm:grid-cols-3 lg:gap-5">
          {REWARDS.map((r, i) => (
            <li
              key={r.title}
              className={cn(
                'relative flex flex-col overflow-hidden rounded-card p-6 sm:p-7',
                i === 0 ? 'bg-brand-900 text-white' : 'border border-ink-200 bg-white',
              )}
            >
              <r.icon
                className={cn('h-8 w-8', i === 0 ? 'text-flame-400' : 'text-brand-700')}
                aria-hidden="true"
              />
              <h3 className={cn('mt-8 font-display text-title-lg', i === 0 ? 'text-white' : 'text-ink-950')}>{r.title}</h3>
              <p className={cn('ds-tabular mt-1 flex items-center gap-1.5 text-body font-semibold', i === 0 ? 'text-flame-300' : 'text-flame-600')}>
                <Coins className="h-4 w-4" aria-hidden="true" />
                {fmt(r.cost)} Coins
              </p>
              {signedIn && (
                <p className={cn('mt-4 text-small', i === 0 ? 'text-brand-200' : 'text-ink-500')}>
                  {balance >= r.cost ? 'You have enough coins for this.' : `${fmt(r.cost - balance)} more coins to go.`}
                </p>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="How it works">
        <StepTimeline
          steps={[
            { title: 'Create your account', text: 'Sign up and get 25 Tech Coins straight away.' },
            { title: 'Shop and earn', text: 'Every purchase earns 10 Tech Coins per Rs 5.' },
            { title: 'Spend on rewards', text: 'Trade coins for free shipping or a discount.' },
          ]}
        />
      </Section>

      {signedIn ? (
        <CtaBand
          tone="flame"
          title="Keep earning coins"
          actions={
            <Button asChild size="lg" className="bg-white text-flame-700 shadow-e2 hover:bg-flame-50">
              <Link to="/search" prefetch="intent">
                Start shopping
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          }
        />
      ) : (
        <CtaBand
          tone="flame"
          title="Get 25 coins for signing up"
          actions={
            <>
              <Button asChild size="lg" className="bg-white text-flame-700 shadow-e2 hover:bg-flame-50">
                <Link to="/sign-up">
                  Create account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className={onNavyOutline}>
                <Link to="/sign-in?redirectTo=/tech-coins">Sign in</Link>
              </Button>
            </>
          }
        />
      )}
    </div>
  );
}
