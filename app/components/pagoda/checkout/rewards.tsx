import { Coins, TicketPercent, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Alert, Button, Input, RemoveButton } from '~/components/ds';

function Block({ icon, title, aside, children }: { icon: ReactNode; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2.5 text-body-lg font-semibold text-ink-950">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-flame-50 text-flame-600 [&_svg]:h-[18px] [&_svg]:w-[18px]">{icon}</span>
          {title}
        </h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** The coupon's frame: its own card, or a small heading inside the order summary. */
function CouponShell({ bare, children }: { bare?: boolean; children: ReactNode }) {
  if (!bare) {
    return (
      <Block icon={<TicketPercent />} title="Coupon code">
        {children}
      </Block>
    );
  }
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-small font-semibold text-ink-900">
        <TicketPercent className="h-[18px] w-[18px] text-flame-600" aria-hidden="true" />
        Have a coupon?
      </p>
      {children}
    </div>
  );
}

/** Coupon entry with the applied codes as removable chips. */
export function CouponField({
  codes,
  disabled,
  pending,
  error,
  onApply,
  onRemove,
  bare,
}: {
  /** Inside the order summary: no card of its own, a small heading. */
  bare?: boolean;
  codes: string[];
  disabled?: boolean;
  pending?: 'apply' | 'remove' | null;
  error?: string | null;
  onApply: (code: string) => void;
  onRemove: (code: string) => void;
}) {
  const [code, setCode] = useState('');
  return (
    <CouponShell bare={bare}>
      <form
        className="flex items-start gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!code.trim()) return;
          onApply(code.trim());
          setCode('');
        }}
      >
        <Input
          aria-label="Coupon code"
          name="couponCode"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter a coupon code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          disabled={disabled}
          fieldClassName="min-w-0 flex-1"
          className="uppercase placeholder:normal-case"
        />
        <Button type="submit" variant="outline" disabled={disabled || !code.trim()} loading={pending === 'apply'}>
          Apply
        </Button>
      </form>
      {disabled && <p className="mt-2 text-small text-ink-500">Coupons can&rsquo;t be combined with Tech Coins.</p>}
      {error && (
        <div className="mt-3">
          <Alert tone="danger" title="Coupon not applied">
            {error}
          </Alert>
        </div>
      )}
      {codes.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {codes.map((c) => (
            <li key={c} className="inline-flex h-9 animate-rise items-center gap-1.5 rounded-full bg-success-50 pl-3 pr-1 text-small font-semibold text-success-700 ring-1 ring-success-100">
              <TicketPercent className="h-4 w-4" />
              {c}
              <RemoveButton
                icon="x"
                size="sm"
                label={`Remove coupon ${c}`}
                onClick={() => onRemove(c)}
                pending={pending === 'remove'}
                className="text-success-700 hover:bg-success-100 hover:text-success-800"
              />
            </li>
          ))}
        </ul>
      )}
    </CouponShell>
  );
}

/** Tech Coins redemption (multiples of 50). Validation messages come from the caller. */
export function TechCoinsField({
  signedIn,
  available,
  applied,
  couponApplied,
  pending,
  error,
  onRedeem,
  onRemove,
}: {
  signedIn: boolean;
  available?: number | null;
  applied: boolean;
  couponApplied: boolean;
  pending?: boolean;
  error?: string | null;
  onRedeem: (value: string) => void;
  onRemove: () => void;
}) {
  const [value, setValue] = useState('');
  useEffect(() => {
    if (applied) setValue('');
  }, [applied]);

  if (!signedIn) {
    return (
      <Block icon={<Coins />} title="Tech Coins">
        <p className="text-body text-ink-600">
          <Link to="/sign-in" className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
            Sign in
          </Link>{' '}
          to earn and redeem Tech Coins on this order.
        </p>
      </Block>
    );
  }

  const locked = couponApplied || applied;
  return (
    <Block
      icon={<Coins />}
      title="Tech Coins"
      aside={
        <span className="ds-tabular rounded-full bg-ink-50 px-2.5 py-1 text-small font-semibold text-ink-800 ring-1 ring-ink-100">
          {available ?? 0} available
        </span>
      }
    >
      {applied ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-control bg-success-50 p-3 ring-1 ring-success-100">
          <p className="text-small text-success-700">Tech Coins are applied. Remove them to change the items in your order.</p>
          <Button type="button" size="sm" variant="outline" onClick={onRemove} loading={pending} leadingIcon={<X className="h-3.5 w-3.5" />}>
            Remove
          </Button>
        </div>
      ) : (
        <form
          className="flex items-start gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            onRedeem(value);
          }}
        >
          <Input
            aria-label="Tech Coins to use"
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. 100"
            disabled={locked}
            hint={couponApplied ? undefined : 'Use them in multiples of 50.'}
            fieldClassName="min-w-0 flex-1"
            className="ds-tabular"
          />
          <Button type="submit" variant="outline" disabled={locked || !value} loading={pending}>
            Redeem
          </Button>
        </form>
      )}
      {couponApplied && !applied && (
        <p className="mt-2 text-small text-warning-700">Tech Coins can&rsquo;t be used with a coupon. Remove the coupon to use them.</p>
      )}
      {error && (
        <div className="mt-3">
          <Alert tone="danger" title="Tech Coins not applied">
            {error}
          </Alert>
        </div>
      )}
    </Block>
  );
}
