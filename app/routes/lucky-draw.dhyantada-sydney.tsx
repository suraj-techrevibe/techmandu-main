import { ArrowRight, Gift, PackageSearch, Ticket } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useFetcher, useLoaderData, type LoaderFunctionArgs, type MetaFunction } from 'react-router';
import { Alert, Button, EmptyState, Input } from '~/components/ds';
import { ComboCard, JourneySteps, LuckyDrawHero, StepHeading } from '~/components/pagoda/lucky-draw';
import { APP_META_TITLE } from '~/constants';
import { getActiveCustomer } from '~/providers/customer/customer';
import { getActiveOrder } from '~/providers/orders/order';
import {
  GIFT_MESSAGES,
  GIFT_SIGN_IN_URL,
  giftComboLines,
  hasGiftVoucher,
  isGiftComboSlug,
  isGiftVoucher,
  LUCKY_DRAW_VOUCHER,
} from '~/utils/lucky-draw';
import { getGiftCombos, getRedeemedGift } from '~/utils/lucky-draw.server';
import type { LuckyDrawResponse } from './api.lucky-draw';

export const meta: MetaFunction = () => [
  { title: `Dhyantada Sydney Lucky Draw - ${APP_META_TITLE}` },
  { name: 'description', content: 'Redeem your Dhyantada Sydney lucky draw gift and send it to someone special in Nepal.' },
  // A page for one winner: keep it out of search engines.
  { name: 'robots', content: 'noindex, nofollow' },
];

/** Set by the gift checkout when the voucher stopped being valid. */
const VOUCHER_ERRORS: Record<string, string> = {
  redeemed: GIFT_MESSAGES.redeemed,
  inactive: GIFT_MESSAGES.inactive,
  invalid: GIFT_MESSAGES.invalid,
};

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const [combos, { activeCustomer }, activeOrder] = await Promise.all([
    getGiftCombos(request),
    getActiveCustomer({ request }),
    getActiveOrder({ request }),
  ]);
  const redeemed = activeCustomer ? await getRedeemedGift(request) : null;

  // Keep the winner's choice: from the sign-in round trip, or from the cart.
  const paramCombo = url.searchParams.get('combo');
  const cartCombo = giftComboLines(activeOrder)[0]?.productVariant.product.slug;
  const initialCombo = [paramCombo, cartCombo].find((s) => isGiftComboSlug(s) && combos.some((c) => c.slug === s)) ?? null;
  const paramVoucher = url.searchParams.get('voucher');
  const initialVoucher = isGiftVoucher(paramVoucher) || hasGiftVoucher(activeOrder) ? LUCKY_DRAW_VOUCHER : '';

  return {
    combos,
    signedIn: !!activeCustomer,
    firstName: activeCustomer?.firstName ?? null,
    redeemed,
    initialCombo,
    initialVoucher,
    voucherError: VOUCHER_ERRORS[url.searchParams.get('voucherError') ?? ''] ?? null,
    otherItems: (activeOrder?.lines ?? []).filter((l) => !isGiftComboSlug(l.productVariant.product.slug)).length,
  };
}

type VoucherState = { status: 'idle' } | { status: 'ok' } | { status: 'error'; message: string };

export default function LuckyDrawPage() {
  const { combos, signedIn, firstName, redeemed, initialCombo, initialVoucher, voucherError, otherItems } = useLoaderData<typeof loader>();
  const [voucher, setVoucher] = useState(initialVoucher);
  const [voucherState, setVoucherState] = useState<VoucherState>(voucherError ? { status: 'error', message: voucherError } : { status: 'idle' });
  const [selected, setSelected] = useState<string | null>(initialCombo);
  const [formError, setFormError] = useState<string | null>(null);
  const check = useFetcher<LuckyDrawResponse>();
  const redeem = useFetcher<LuckyDrawResponse>();
  const voucherRef = useRef<HTMLInputElement>(null);
  const redeemRef = useRef<HTMLElement>(null);

  const selectedCombo = combos.find((c) => c.slug === selected);
  const checking = check.state !== 'idle';
  // A redeem that succeeds navigates to checkout: stay busy until it lands.
  const redeeming = redeem.state !== 'idle';

  const scrollToVoucher = () => {
    redeemRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => voucherRef.current?.focus({ preventScroll: true }), 450);
  };

  useEffect(() => {
    if (check.state !== 'idle' || !check.data) return;
    setVoucherState(check.data.ok ? { status: 'ok' } : { status: 'error', message: check.data.message ?? GIFT_MESSAGES.invalid });
  }, [check.state, check.data]);

  useEffect(() => {
    if (redeem.state !== 'idle' || !redeem.data || redeem.data.ok) return;
    const message = redeem.data.message ?? 'Something went wrong. Please try again.';
    if (redeem.data.field === 'voucher') {
      setVoucherState({ status: 'error', message });
      scrollToVoucher();
    } else {
      setFormError(message);
    }
  }, [redeem.state, redeem.data]);

  const submitCheck = (e: FormEvent) => {
    e.preventDefault();
    if (!voucher.trim()) {
      setVoucherState({ status: 'error', message: GIFT_MESSAGES.emptyCode });
      voucherRef.current?.focus();
      return;
    }
    check.submit({ intent: 'checkVoucher', voucher: voucher.trim() }, { method: 'post', action: '/api/lucky-draw' });
  };

  const submitRedeem = () => {
    setFormError(null);
    if (!voucher.trim()) {
      setVoucherState({ status: 'error', message: GIFT_MESSAGES.emptyCode });
      scrollToVoucher();
      return;
    }
    if (!selected) {
      setFormError(GIFT_MESSAGES.chooseCombo);
      return;
    }
    redeem.submit({ intent: 'redeem', voucher: voucher.trim(), combo: selected }, { method: 'post', action: '/api/lucky-draw' });
  };

  const choose = (slug: string) => {
    setSelected(slug);
    setFormError(null);
  };

  return (
    <div className="font-text text-ink-900 antialiased">
      <LuckyDrawHero onRedeem={scrollToVoucher} />

      <section ref={redeemRef} id="redeem" className="scroll-mt-28 bg-sand-50 py-12 sm:py-16">
        <div className="container">
          <div className="mx-auto max-w-5xl space-y-8 sm:space-y-10">
            <div className="text-center">
              <h2 className="font-display text-display-lg text-ink-950">{firstName ? `Let’s send your gift, ${firstName}` : 'Redeem your gift'}</h2>
              <p className="mx-auto mt-2 max-w-2xl text-body-lg text-ink-600">
                It takes a couple of minutes. Delivery anywhere in Nepal is free, and there is nothing to pay.
              </p>
            </div>
            <JourneySteps />

            {redeemed && (
              <Alert
                tone="success"
                title="Your gift has been redeemed"
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/track-order?ordercode=${encodeURIComponent(redeemed.code)}`}>
                      <PackageSearch className="h-4 w-4" />
                      Track your gift
                    </Link>
                  </Button>
                }
              >
                {redeemed.combo}
                {redeemed.recipient ? ` for ${redeemed.recipient}` : ''}
                {redeemed.city ? ` in ${redeemed.city}` : ''}. Redemption reference <span className="ds-tabular font-semibold text-ink-900">{redeemed.code}</span>.
              </Alert>
            )}

            {!signedIn && (
              <Alert
                tone="info"
                title="Are you the winner? Please sign in"
                action={
                  <Button asChild size="sm">
                    <Link to={GIFT_SIGN_IN_URL}>Sign in</Link>
                  </Button>
                }
              >
                {GIFT_MESSAGES.signIn}
              </Alert>
            )}

            {/* Step 1: the voucher, checked on the server. */}
            <div className="rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-7">
              <StepHeading n={1} title="Enter your voucher" lede="You need the voucher code we sent you by email when you won. Enter it below." done={voucherState.status === 'ok'} />
              <form onSubmit={submitCheck} noValidate className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:pl-[52px]">
                <Input
                  ref={voucherRef}
                  name="voucher"
                  label="Voucher code"
                  placeholder="Enter your voucher code"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  leadingIcon={<Ticket />}
                  value={voucher}
                  onChange={(e) => {
                    setVoucher(e.target.value.toUpperCase());
                    setVoucherState({ status: 'idle' });
                  }}
                  error={voucherState.status === 'error' ? voucherState.message : undefined}
                  success={voucherState.status === 'ok' ? 'Voucher accepted. Now choose your gift combo.' : undefined}
                  fieldClassName="flex-1"
                  className="ds-tabular uppercase tracking-[0.12em] placeholder:normal-case placeholder:tracking-normal"
                />
                <Button type="submit" size="md" variant="secondary" loading={checking} className="sm:mt-[26px]">
                  Apply voucher
                </Button>
              </form>
            </div>

            {/* Step 2: exactly one combo, changeable until the gift is confirmed. */}
            <div className="space-y-5">
              <StepHeading n={2} title="Choose your gift combo" lede="Pick one. You can change your mind until you confirm." done={!!selectedCombo} />
              {combos.length === 0 ? (
                <div className="rounded-card bg-white shadow-e1 ring-1 ring-ink-100">
                  <EmptyState icon={<Gift />} title="The gift combos are being prepared">
                    Please check back soon.
                  </EmptyState>
                </div>
              ) : (
                <ul role="list" aria-label="Gift combos" className="grid gap-5 md:grid-cols-3">
                  {combos.map((combo, i) => (
                    <li key={combo.slug}>
                      <ComboCard combo={combo} index={i} selected={combo.slug === selected} onSelect={() => choose(combo.slug)} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Step 3: one action on the server, then checkout for the recipient's details. */}
            <div className="rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-7">
              <StepHeading n={3} title="Send your gift" lede="Next you’ll add the recipient in Nepal, then review everything before you confirm." />
              <div className="mt-5 space-y-4 sm:pl-[52px]">
                <dl className="grid gap-3 rounded-control bg-ink-50 p-4 text-body ring-1 ring-ink-100 sm:grid-cols-2">
                  <div>
                    <dt className="text-micro uppercase text-ink-500">Voucher</dt>
                    <dd className="ds-tabular mt-0.5 font-semibold text-ink-900">{voucher.trim() || <span className="font-normal text-ink-500">Not entered yet</span>}</dd>
                  </div>
                  <div>
                    <dt className="text-micro uppercase text-ink-500">Your gift</dt>
                    <dd className="mt-0.5 font-semibold text-ink-900">
                      {selectedCombo ? `${selectedCombo.name} · approx. ${selectedCombo.value}` : <span className="font-normal text-ink-500">Not chosen yet</span>}
                    </dd>
                  </div>
                </dl>
                {signedIn && otherItems > 0 && (
                  <Alert tone="warning" title="Your gift goes in its own order">
                    The {otherItems === 1 ? 'other item' : `${otherItems} other items`} in your cart will be removed when you continue. You can add{' '}
                    {otherItems === 1 ? 'it' : 'them'} again afterwards.
                  </Alert>
                )}
                {formError && (
                  <Alert tone="danger" title="We couldn’t continue">
                    {formError}
                  </Alert>
                )}
                <Button
                  type="button"
                  variant="flame"
                  size="lg"
                  block
                  loading={redeeming}
                  disabled={combos.length === 0}
                  onClick={submitRedeem}
                  trailingIcon={<ArrowRight className="h-4 w-4" />}
                >
                  {signedIn ? 'Redeem my gift' : 'Sign in and redeem my gift'}
                </Button>
              </div>
            </div>

            <p className="text-center text-small text-ink-500">
              Questions about your gift?{' '}
              <Link to="/contact" className="font-semibold text-brand-700 hover:underline">
                Contact us
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
