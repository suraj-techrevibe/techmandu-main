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
 * Stripe's fields restyled to match our own inputs (DS `Input`): Inter, 44px
 * fields, ink borders, the brand focus ring and our label style.
 */
const stripeAppearance: StripeElementsOptions['appearance'] = {
  theme: 'flat',
  labels: 'above',
  variables: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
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
          buttonType: { applePay: 'buy', googlePay: 'buy' },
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

/* ------------------------------------------------------ Ineligible note */

/**
 * Why a method can't be used. When it's only the order's currency (Khalti on
 * a USD order), offers to switch the store and cart to a currency it takes.
 */
function IneligibleNote({ method }: { method: Method }) {
  const { activeOrder } = useOutletContext<OutletContext>();
  const { updateCurrency, isChanging } = useCurrency();
  const orderCurrency = activeOrder?.currencyCode;
  const switchTo =
    orderCurrency && !method.availableCurrencies.includes(orderCurrency) ? method.availableCurrencies[0] : undefined;
  return (
    <Alert
      tone="warning"
      title={switchTo ? `Available when paying in ${switchTo}` : 'Not available for this order'}
      action={
        switchTo ? (
          <Button type="button" size="sm" variant="outline" loading={isChanging} onClick={() => updateCurrency(switchTo as CurrencyCode)}>
            Pay in {switchTo}
          </Button>
        ) : undefined
      }
    >
      {!switchTo ? method.eligibilityMessage ?? undefined : undefined}
    </Alert>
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
      <Button type="submit" size="lg" block disabled={!method.isEligible} loading={isSubmitting}>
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
  const [selected, setSelected] = useState(() => (methods.find((m) => m.isEligible) ?? methods[0])?.code ?? '');
  const method = methods.find((m) => m.code === selected);
  const kind = method ? kindOf(method) : 'other';

  return (
    <div className="space-y-5">
      <RadioCards
        aria-label="Payment method"
        value={selected}
        onValueChange={setSelected}
        options={methods.map((m) => {
          const k = kindOf(m);
          return {
            value: m.code,
            label: (
              <span className="flex flex-wrap items-center gap-2">
                {k === 'stripe' ? 'Credit / debit card' : k === 'khalti' ? 'Khalti' : m.name}
                {!m.isEligible && <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-600">Unavailable</span>}
              </span>
            ),
            description: describe(m, k),
            icon: <MethodLogo kind={k} />,
          };
        })}
      />

      {method && (
        <div key={method.code} className="animate-rise rounded-card bg-ink-25 p-4 ring-1 ring-ink-100 sm:p-5">
          {!method.isEligible ? (
            <div className="space-y-3">
              <IneligibleNote method={method} />
              {kind !== 'stripe' && <SubmitMethod method={method} kind={kind} total={total} />}
            </div>
          ) : kind === 'stripe' ? (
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
                  fonts: [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap' }],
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
    </div>
  );
}
