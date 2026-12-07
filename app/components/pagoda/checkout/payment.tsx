import { Elements, ExpressCheckoutElement, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import type { StripeElementsOptions } from '@stripe/stripe-js';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { Banknote, Lock, QrCode, Wallet } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Form, useNavigation, useOutletContext } from 'react-router';
import khaltiLogo from '~/assets/svgs/payment-methods/khalti.svg';
import mastercardLogo from '~/assets/svgs/payment-methods/mastercard.svg';
import visaLogo from '~/assets/svgs/payment-methods/visa.svg';
import { Alert, Button, RadioCards } from '~/components/ds';
import { useCurrency } from '~/contexts/currencyContext';
import type { CurrencyCode, EligiblePaymentMethodsQuery } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import type { OutletContext } from '~/types';

type Method = EligiblePaymentMethodsQuery['eligiblePaymentMethods'][number];
type Kind = 'stripe' | 'khalti' | 'qr' | 'cash' | 'other';

function kindOf(m: Method): Kind {
  const code = m.code.toLowerCase();
  const name = (m.name ?? '').toLowerCase();
  if (code.includes('stripe')) return 'stripe';
  if (code.includes('khalti') || name.includes('khalti')) return 'khalti';
  if (code.includes('qr') || name.includes('qr')) return 'qr';
  if (code.includes('cash') || code.includes('cod') || name.includes('cash')) return 'cash';
  return 'other';
}

const tile = 'flex h-10 w-14 shrink-0 items-center justify-center rounded-[10px] bg-white ring-1 ring-ink-100 shadow-e1';

function MethodLogo({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'stripe':
      return (
        <span className="flex gap-1.5">
          <span className={cn(tile, 'w-11')}>
            <img src={visaLogo} alt="Visa" className="h-3 w-auto" />
          </span>
          <span className={cn(tile, 'hidden w-11 sm:flex')}>
            <img src={mastercardLogo} alt="Mastercard" className="h-[18px] w-auto" />
          </span>
        </span>
      );
    case 'khalti':
      return (
        <span className={tile}>
          <img src={khaltiLogo} alt="Khalti" className="h-[22px] w-auto" />
        </span>
      );
    case 'qr':
      return <span className={cn(tile, 'text-ink-800')}><QrCode className="h-5 w-5" /></span>;
    case 'cash':
      return <span className={cn(tile, 'text-success-700')}><Banknote className="h-5 w-5" /></span>;
    default:
      return <span className={cn(tile, 'text-brand-700')}><Wallet className="h-5 w-5" /></span>;
  }
}

function describe(m: Method, kind: Kind) {
  if (kind === 'stripe') return 'Visa, Mastercard and more, processed securely by Stripe.';
  if (kind === 'khalti') return "Pay with your Khalti wallet. You'll be redirected to Khalti to complete the payment.";
  // Descriptions are rich text in the admin; show them as plain text.
  return m.description?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() || undefined;
}

/* --------------------------------------------------------------- Stripe */

let _stripe: Promise<Stripe | null>;
function getStripe(publishableKey: string) {
  if (!_stripe) {
    _stripe = loadStripe(publishableKey);
  }
  return _stripe;
}

/**
 * Stripe's fields restyled to match our own inputs (DS `Input`): Poppins, 44px
 * fields, ink borders, the brand focus ring and our label style.
 */
const stripeAppearance: StripeElementsOptions['appearance'] = {
  theme: 'flat',
  labels: 'above',
  variables: {
    fontFamily: 'Poppins, ui-sans-serif, system-ui, sans-serif',
    fontSizeBase: '15px',
    fontWeightNormal: '400',
    fontWeightMedium: '500',
    colorPrimary: '#253574',
    colorText: '#0C0F17',
    colorTextSecondary: '#4E566A',
    colorTextPlaceholder: '#9AA2B4',
    colorBackground: '#FFFFFF',
    colorDanger: '#D92D20',
    colorSuccess: '#039855',
    colorIcon: '#6B7489',
    borderRadius: '10px',
    spacingUnit: '4px',
    gridRowSpacing: '18px',
    gridColumnSpacing: '12px',
    focusOutline: 'none',
  },
  rules: {
    '.Label': { fontSize: '14px', fontWeight: '500', color: '#252B3A', marginBottom: '6px' },
    '.Input': {
      backgroundColor: '#FFFFFF',
      border: '1px solid #E1E4EC',
      boxShadow: 'none',
      padding: '11px 14px',
      lineHeight: '20px',
      transition: 'border-color 150ms ease, box-shadow 150ms ease',
    },
    '.Input:hover': { borderColor: '#C9CEDA' },
    '.Input:focus': { borderColor: '#3E56A6', boxShadow: '0 0 0 4px rgba(62, 86, 166, 0.16)' },
    '.Input--invalid': { borderColor: '#F04438', boxShadow: 'none', color: '#0C0F17' },
    '.Input--invalid:focus': { boxShadow: '0 0 0 4px rgba(240, 68, 56, 0.16)' },
    '.Error': { fontSize: '13px', marginTop: '6px' },
    '.AccordionItem': { border: 'none', boxShadow: 'none', padding: '0', backgroundColor: 'transparent' },
    '.Block': { border: '1px solid #E1E4EC', boxShadow: 'none', borderRadius: '12px', backgroundColor: '#FBFBFD' },
    '.CheckboxInput': { border: '1.5px solid #C9CEDA', boxShadow: 'none' },
    '.CheckboxInput--checked': { backgroundColor: '#253574', borderColor: '#253574' },
    '.TermsText': { fontSize: '12px', color: '#6B7489' },
  },
};

function StripeCardForm({ orderCode, total }: { orderCode: string; total: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  // Apple Pay / Google Pay buttons only render where the device has a wallet.
  const [hasWallet, setHasWallet] = useState(false);
  const returnUrl = () => location.origin + `/checkout/confirmation/${orderCode}`;

  const confirmWallet = async () => {
    if (!stripe || !elements) return;
    setErrorMessage(undefined);
    const result = await stripe.confirmPayment({ elements, confirmParams: { return_url: returnUrl() } });
    if (result.error) setErrorMessage(result.error.message);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!stripe || !elements) {
      // Stripe.js has not loaded yet.
      return;
    }
    setSubmitting(true);
    setErrorMessage(undefined);
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: returnUrl(),
      },
    });
    // On success the customer is redirected to return_url, so we only get here on error.
    if (result.error) {
      setErrorMessage(result.error.message);
    }
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ExpressCheckoutElement
        options={{
          buttonHeight: 52,
          buttonType: { applePay: 'plain', googlePay: 'plain' },
          paymentMethods: { applePay: 'always', googlePay: 'always', link: 'never', paypal: 'never', amazonPay: 'never', klarna: 'never' },
        }}
        onReady={({ availablePaymentMethods }) => setHasWallet(!!availablePaymentMethods && Object.values(availablePaymentMethods).some(Boolean))}
        onConfirm={confirmWallet}
      />
      {hasWallet && (
        <div className="flex items-center gap-3 text-micro uppercase text-ink-400">
          <span className="h-px flex-1 bg-ink-100" />
          or pay by card
          <span className="h-px flex-1 bg-ink-100" />
        </div>
      )}
      <PaymentElement
        options={{
          // Wallets live in the express buttons above, not twice.
          wallets: { applePay: 'never', googlePay: 'never', link: 'never' },
          // One method only, so no tab header: just the fields.
          layout: { type: 'accordion', defaultCollapsed: false, radios: 'never', spacedAccordionItems: false },
          defaultValues: { billingDetails: { address: { country: 'NP' } } },
        }}
      />
      {errorMessage && (
        <Alert tone="danger" title="Card payment didn't go through">
          {errorMessage}
        </Alert>
      )}
      <Button type="submit" size="lg" block disabled={!stripe || !elements} loading={submitting} leadingIcon={<Lock className="h-4 w-4" />}>
        Pay {total}
      </Button>
    </form>
  );
}

/* ------------------------------------------------- Currency-only methods */

/** The currency a method would take this order in, when currency is its only blocker. */
function currencyFix(method: Method, orderCurrency?: string) {
  return orderCurrency && !(method.availableCurrencies as string[]).includes(orderCurrency) ? method.availableCurrencies[0] : undefined;
}

/**
 * Methods that only need a different currency (Khalti on a USD cart) aren't
 * offered as choices; one quiet line says how to get them instead.
 */
function SwitchCurrencyHint({ methods, currency }: { methods: Method[]; currency: string }) {
  const { updateCurrency, isChanging } = useCurrency();
  const names = methods.map((m) => (kindOf(m) === 'khalti' ? 'Khalti' : m.name));
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-control bg-ink-25 px-4 py-3 ring-1 ring-ink-100">
      <span className="flex min-w-0 items-center gap-3 text-small text-ink-700">
        <span className="flex shrink-0 -space-x-1">
          {methods.map((m) => (
            <MethodLogo key={m.code} kind={kindOf(m)} />
          ))}
        </span>
        <span>
          {names.join(' and ')} {methods.length === 1 ? 'is' : 'are'} available when paying in {currency}.
        </span>
      </span>
      <Button type="button" size="sm" variant="outline" loading={isChanging} onClick={() => updateCurrency(currency as CurrencyCode)}>
        Pay in {currency}
      </Button>
    </div>
  );
}

/* ------------------------------------------------------- Method picker */

function SubmitMethod({ method, kind, total }: { method: Method; kind: Kind; total: string }) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state !== 'idle' && navigation.formData?.get('paymentMethodCode') === method.code;
  const label =
    kind === 'khalti' ? 'Continue to Khalti' : kind === 'qr' ? 'Continue to QR payment' : `Place order · ${total}`;
  return (
    <Form method="post" className="space-y-3">
      <input type="hidden" name="paymentMethodCode" value={method.code} />
      <Button type="submit" size="lg" block loading={isSubmitting}>
        {label}
      </Button>
      {kind === 'khalti' && <p className="text-center text-small text-ink-500">You&rsquo;ll come back here once Khalti confirms the payment.</p>}
    </Form>
  );
}

export function PaymentMethods({
  methods,
  orderCode,
  total,
  stripe,
}: {
  methods: Method[];
  orderCode: string;
  total: string;
  stripe: { clientSecret?: string; publishableKey?: string; error?: string; errorTitle: ReactNode };
}) {
  const { activeOrder } = useOutletContext<OutletContext>();
  // Only offer what can actually be used. Methods that would work in another
  // currency get a one-line hint below; anything else ineligible is hidden.
  const usable = methods.filter((m) => m.isEligible);
  const byCurrency = new Map<string, Method[]>();
  for (const m of methods) {
    const fix = !m.isEligible ? currencyFix(m, activeOrder?.currencyCode) : undefined;
    if (fix) byCurrency.set(fix, [...(byCurrency.get(fix) ?? []), m]);
  }
  const [selected, setSelected] = useState(() => usable[0]?.code ?? '');
  const method = usable.find((m) => m.code === selected) ?? usable[0];
  const kind = method ? kindOf(method) : 'other';
  const hints = [...byCurrency].map(([currency, ms]) => <SwitchCurrencyHint key={currency} methods={ms} currency={currency} />);

  if (usable.length === 0) {
    return (
      <div className="space-y-3">
        <Alert tone="warning" title="No payment method is available for this order">
          {hints.length ? 'Switch currency to pay with one of these:' : 'Please contact us and we\u2019ll help you complete it.'}
        </Alert>
        {hints}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <RadioCards
        aria-label="Payment method"
        value={method?.code ?? ''}
        onValueChange={setSelected}
        options={usable.map((m) => {
          const k = kindOf(m);
          return {
            value: m.code,
            label: k === 'stripe' ? 'Credit / debit card' : k === 'khalti' ? 'Khalti' : m.name,
            description: describe(m, k),
            icon: <MethodLogo kind={k} />,
          };
        })}
      />

      {method && (
        <div key={method.code} className="animate-rise rounded-card bg-ink-25 p-4 ring-1 ring-ink-100 sm:p-5">
          {kind === 'stripe' ? (
            stripe.error ? (
              <Alert tone="danger" title={stripe.errorTitle}>
                {stripe.error}
              </Alert>
            ) : stripe.clientSecret && stripe.publishableKey ? (
              <Elements
                // Stripe can't swap the payment under a mounted form. When the
                // order's total or currency changes (coupon, Tech Coins, a
                // currency switch) the loader creates a new PaymentIntent, and
                // this key remounts the form on it. Without it the card is
                // charged the old amount in the old currency.
                key={stripe.clientSecret}
                stripe={getStripe(stripe.publishableKey)}
                options={{
                  clientSecret: stripe.clientSecret,
                  appearance: stripeAppearance,
                  fonts: [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap' }],
                }}
              >
                <StripeCardForm orderCode={orderCode} total={total} />
              </Elements>
            ) : (
              <Alert tone="danger" title={stripe.errorTitle}>
                Card payments aren&rsquo;t ready right now. Please choose another method.
              </Alert>
            )
          ) : (
            <SubmitMethod method={method} kind={kind} total={total} />
          )}
        </div>
      )}
      {hints}
    </div>
  );
}
