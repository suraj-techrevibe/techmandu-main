import { ValidatedForm } from '@rvf/react-router';
import { withZod } from '@rvf/zod';
import { ArrowRight, Gift, MapPin, ShieldCheck, Truck, UserRound } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useFetcher, useSearchParams } from 'react-router';
import { Alert, Badge, Button, EmptyState, formatMoney, Input, RadioCards, Spinner } from '~/components/ds';
import { AddressSelect, CheckoutSection, useAreaNames } from '~/components/pagoda/checkout/forms';
import { thumb } from '~/components/pagoda/checkout/summary';
import { FormInput, FormTextarea } from '~/components/pagoda/page';
import type { EligibleShippingMethodsQuery, OrderDetailFragment } from '~/generated/graphql';
import type { LuckyDrawResponse } from '~/routes/api.lucky-draw';
import type { OutletContext, Province } from '~/types';
import { hasAddressValue } from '~/utils/address';
import {
  GIFT_MESSAGES,
  GIFT_SIGN_IN_URL,
  giftComboLines,
  giftOrderProblem,
  LUCKY_DRAW_PATH,
  parseStreetLine2,
  type GiftOrderProblem,
} from '~/utils/lucky-draw';
import { GiftDetailsSchema } from '~/utils/validation';

type ShippingMethods = EligibleShippingMethodsQuery['eligibleShippingMethods'];
type Address = OrderDetailFragment['shippingAddress'];

const GIFT_STEPS = ['details', 'delivery', 'review'] as const;
type GiftStep = (typeof GIFT_STEPS)[number];

const real = (v: string | null | undefined) => (hasAddressValue(v) && v !== 'default' ? v : '');
const addressDone = (a: Address) => !!a && !!real(a.streetLine1) && !!real(a.city) && !!real(a.fullName) && !!a.countryCode;

/* ------------------------------------------------------------ Problems */

/** A TEKYSYD order that can't go through the gift checkout, and the way out. */
function GiftProblem({ problem }: { problem: GiftOrderProblem }) {
  const remove = useFetcher<LuckyDrawResponse>();
  const busy = remove.state !== 'idle';
  const removeButton = (scope: 'voucher' | 'all', label: string) => (
    <Button
      type="button"
      size="sm"
      loading={busy}
      onClick={() => remove.submit({ intent: 'removeGift', scope }, { method: 'post', action: '/api/lucky-draw' })}
    >
      {label}
    </Button>
  );
  const back = (
    <Button asChild size="sm" variant="outline">
      <Link to={LUCKY_DRAW_PATH}>Go to the gift page</Link>
    </Button>
  );

  let alert: ReactNode;
  switch (problem) {
    case 'signed-out':
      alert = (
        <Alert
          tone="info"
          title="Please sign in to redeem your gift"
          action={
            <Button asChild size="sm">
              <Link to={GIFT_SIGN_IN_URL}>Sign in</Link>
            </Button>
          }
        >
          {GIFT_MESSAGES.signIn}
        </Alert>
      );
      break;
    case 'not-winner':
      alert = (
        <Alert tone="danger" title={GIFT_MESSAGES.notWinner} action={<div className="flex flex-wrap gap-2">{removeButton('all', 'Remove the gift from my cart')}</div>}>
          Only the winner&rsquo;s account gets the gift free, so this order can&rsquo;t continue. If you are the winner, sign out and sign in
          with the account we set up for you.
        </Alert>
      );
      break;
    case 'no-combo':
      alert = (
        <Alert
          tone="warning"
          title="This voucher is only for the Dhyantada Sydney gift"
          action={
            <div className="flex flex-wrap gap-2">
              {removeButton('voucher', 'Remove the voucher')}
              {back}
            </div>
          }
        >
          Remove it to check out this order as usual, or go to the gift page to redeem your gift.
        </Alert>
      );
      break;
    case 'not-only-combo':
      alert = (
        <Alert
          tone="warning"
          title="Your gift order can only hold your one gift combo"
          action={
            <Button asChild size="sm">
              <Link to={LUCKY_DRAW_PATH}>Back to my gift</Link>
            </Button>
          }
        >
          Go back to the gift page and redeem it again: we&rsquo;ll set the order to just your chosen combo.
        </Alert>
      );
      break;
  }

  return (
    <div className="space-y-4">
      {alert}
      {remove.data && !remove.data.ok && remove.data.message && (
        <Alert tone="danger" title="That didn’t work">
          {remove.data.message}
        </Alert>
      )}
    </div>
  );
}

/* ----------------------------------------------------- Details form */

function Fieldset({ icon, legend, hint, children }: { icon: ReactNode; legend: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-700 [&_svg]:h-4 [&_svg]:w-4">{icon}</span>
        <span className="font-display text-title text-ink-950">{legend}</span>
      </legend>
      {hint && <p className="-mt-1 text-small text-ink-500">{hint}</p>}
      {children}
    </fieldset>
  );
}

function GiftDetailsForm({ order, deliveryAreas }: { order: OrderDetailFragment; deliveryAreas: Province[] }) {
  const [, setSearchParams] = useSearchParams();
  const fetcher = useFetcher<LuckyDrawResponse>();
  const shipping = order.shippingAddress;
  const billing = order.billingAddress;
  const street = parseStreetLine2(shipping?.streetLine2);
  const customerName = [order.customer?.firstName, order.customer?.lastName].filter(Boolean).join(' ');

  const defaults = {
    winnerName: real(billing?.fullName) || customerName,
    winnerPhone: real(billing?.phoneNumber),
    recipientName: real(shipping?.fullName),
    recipientPhone: real(shipping?.phoneNumber),
    province: real(shipping?.province),
    city: real(shipping?.city),
    area: real(shipping?.streetLine1),
    ward: street.ward,
    tole: street.tole,
    landmark: street.landmark ?? '',
    instructions: order.customFields?.orderNotes ?? '',
  };

  const [province, setProvince] = useState(defaults.province);
  const [city, setCity] = useState(defaults.city);
  const [area, setArea] = useState(defaults.area);
  const cities = useMemo(() => deliveryAreas.find((p) => p.name === province)?.cities ?? [], [province, deliveryAreas]);
  const areas = useMemo(() => cities.find((c) => c.name === city)?.areas ?? [], [city, cities]);

  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data?.ok) {
      setSearchParams({ step: 'delivery' }, { preventScrollReset: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetcher.state, fetcher.data]);

  return (
    <ValidatedForm
      validator={withZod(GiftDetailsSchema)}
      defaultValues={defaults}
      fetcher={fetcher}
      method="post"
      action="/api/lucky-draw"
      className="space-y-8"
    >
      <input type="hidden" name="intent" value="setGiftDetails" />

      <Fieldset icon={<UserRound />} legend="You, the winner" hint="We’ll send the confirmation and delivery updates to your email.">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput name="winnerName" label="Your full name" autoComplete="name" defaultValue={defaults.winnerName} />
          <Input label="Email" value={order.customer?.emailAddress ?? ''} disabled readOnly hint="From your account" />
          <FormInput
            name="winnerPhone"
            label="Your phone number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            optional
            hint="With the country code, e.g. +61 4XX XXX XXX"
            defaultValue={defaults.winnerPhone}
            fieldClassName="sm:col-span-2"
          />
        </div>
      </Fieldset>

      <Fieldset icon={<MapPin />} legend="Who receives the gift in Nepal" hint="The person we deliver to. Delivery is in Nepal only.">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput name="recipientName" label="Recipient’s full name" autoComplete="off" defaultValue={defaults.recipientName} />
          <FormInput
            name="recipientPhone"
            label="Recipient’s mobile number"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            hint="e.g. 98XXXXXXXX or +977 98XXXXXXXX"
            defaultValue={defaults.recipientPhone}
          />
          <AddressSelect
            name="province"
            label="Province"
            value={province}
            onChange={(e) => {
              setProvince(e.target.value);
              setCity('');
              setArea('');
            }}
            placeholder="Select province"
          >
            {deliveryAreas.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </AddressSelect>
          <AddressSelect
            name="city"
            label="District / city"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setArea('');
            }}
            placeholder={province ? 'Select district or city' : 'Choose a province first'}
            disabled={!province}
          >
            {cities.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </AddressSelect>
          <AddressSelect
            name="area"
            label="Municipality / area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder={city ? 'Select area' : 'Choose a district or city first'}
            disabled={!city}
          >
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </AddressSelect>
          <FormInput name="ward" label="Ward no." inputMode="numeric" autoComplete="off" placeholder="e.g. 4" defaultValue={defaults.ward} />
          <FormInput name="tole" label="Street / tole" autoComplete="off" defaultValue={defaults.tole} />
          <FormInput name="landmark" label="House no. / landmark" optional autoComplete="off" placeholder="e.g. House 12, opposite the temple" defaultValue={defaults.landmark} />
          <FormTextarea
            name="instructions"
            label="Delivery instructions"
            optional
            maxLength={250}
            showCount
            placeholder="Anything the delivery team should know, e.g. call before arriving"
            defaultValue={defaults.instructions}
            fieldClassName="sm:col-span-2"
          />
        </div>
      </Fieldset>

      {fetcher.data && !fetcher.data.ok && fetcher.data.message && (
        <Alert tone="danger" title="We couldn’t save these details">
          {fetcher.data.message}
        </Alert>
      )}
      <Button type="submit" size="lg" block loading={fetcher.state !== 'idle'} trailingIcon={<ArrowRight className="h-4 w-4" />}>
        Continue to delivery
      </Button>
    </ValidatedForm>
  );
}

/* ------------------------------------------------------------ Review */

function ReviewCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3.5 rounded-control bg-ink-25 p-4 ring-1 ring-ink-100">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink-600 ring-1 ring-ink-100 [&_svg]:h-[18px] [&_svg]:w-[18px]">{icon}</span>
      <div className="min-w-0 text-body text-ink-800 [overflow-wrap:anywhere]">
        <p className="text-micro uppercase text-ink-500">{title}</p>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}

function recipientLines(address: Address, areaNames: Map<string, string>) {
  if (!address) return [];
  const street = parseStreetLine2(address.streetLine2);
  return [
    [real(address.streetLine1) && (areaNames.get(address.streetLine1!) ?? address.streetLine1), street.ward && `Ward ${street.ward}`].filter(Boolean).join(', '),
    street.tole,
    street.landmark,
    [real(address.city), real(address.province)].filter(Boolean).join(', '),
    'Nepal',
  ].filter((v): v is string => !!v);
}

/* ------------------------------------------------------- Gift checkout */

/**
 * Checkout for the lucky-draw gift (voucher TEKYSYD): the winner and the
 * recipient in Nepal, the free delivery, no payment, and a review before
 * the gift is placed as a 0-total order.
 */
export function GiftCheckout({
  order,
  signedIn,
  deliveryAreas,
  shippingMethods,
  activeOrderFetcher,
}: {
  order: OrderDetailFragment;
  signedIn: boolean;
  deliveryAreas: Province[];
  shippingMethods: ShippingMethods;
  activeOrderFetcher: OutletContext['activeOrderFetcher'];
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const place = useFetcher<LuckyDrawResponse>();
  const areaNames = useAreaNames(deliveryAreas);
  const problem = giftOrderProblem(order, signedIn);

  if (problem) return <GiftProblem problem={problem} />;

  const combo = giftComboLines(order)[0];
  const detailsDone = addressDone(order.shippingAddress) && addressDone(order.billingAddress);
  const method = order.shippingLines[0]?.shippingMethod;
  const deliveryDone = !!method;
  const free = order.totalWithTax === 0;
  const currency = order.currencyCode;

  const requested = searchParams.get('step') as GiftStep | null;
  let step: GiftStep = requested && GIFT_STEPS.includes(requested) ? requested : !detailsDone ? 'details' : !deliveryDone ? 'delivery' : 'review';
  if (step !== 'details' && !detailsDone) step = 'details';
  if (step === 'review' && !deliveryDone) step = 'delivery';

  const fetcherAction = activeOrderFetcher.state !== 'idle' ? activeOrderFetcher.formData?.get('action') : null;
  const pendingMethodId = fetcherAction === 'setShippingMethod' ? String(activeOrderFetcher.formData?.get('shippingMethodId') ?? '') : null;
  const delivery = order.shippingWithTax === 0 ? 'Free' : formatMoney(order.shippingWithTax, currency);
  const winner = order.billingAddress;
  const recipient = order.shippingAddress;

  return (
    <div className="space-y-4">
      <CheckoutSection
        index={1}
        title="Winner and recipient"
        summary={
          detailsDone ? (
            <>
              <span className="block">From {real(winner?.fullName)}</span>
              <span className="block">
                To {real(recipient?.fullName)}, {recipientLines(recipient, areaNames)[0]}, {real(recipient?.city)}
              </span>
            </>
          ) : undefined
        }
        complete={detailsDone}
        open={step === 'details'}
        onEdit={() => setSearchParams({ step: 'details' })}
        badge={<Badge tone="brand" icon={<UserRound className="h-3.5 w-3.5" />}>Signed in</Badge>}
      >
        <GiftDetailsForm order={order} deliveryAreas={deliveryAreas} />
      </CheckoutSection>

      <CheckoutSection
        index={2}
        title="Delivery"
        summary={method ? `${method.name} · ${delivery}` : undefined}
        complete={deliveryDone}
        open={step === 'delivery'}
        locked={!detailsDone}
        onEdit={() => setSearchParams({ step: 'delivery' })}
      >
        <div className="space-y-4">
          {shippingMethods.length === 0 ? (
            <EmptyState icon={<Truck />} title="No delivery options yet">
              We couldn&rsquo;t find a delivery method for this area. Check the recipient&rsquo;s area, or contact us.
            </EmptyState>
          ) : (
            <RadioCards
              aria-label="Delivery method"
              value={method?.id ?? ''}
              onValueChange={(id) =>
                activeOrderFetcher.submit({ action: 'setShippingMethod', shippingMethodId: id }, { method: 'post', action: '/api/active-order' })
              }
              options={shippingMethods.map((m) => ({
                value: m.id,
                label: m.name,
                description: 'Delivered to the recipient’s door',
                icon: <Truck className="h-5 w-5" />,
                aside:
                  pendingMethodId === m.id ? (
                    <Spinner className="h-4 w-4 text-brand-700" />
                  ) : m.id === method?.id ? (
                    order.shippingWithTax === 0 ? (
                      <span className="flex items-baseline gap-2">
                        {m.priceWithTax > 0 && <s className="text-small font-normal text-ink-400">{formatMoney(m.priceWithTax, currency)}</s>}
                        <span className="text-success-700">Free</span>
                      </span>
                    ) : (
                      formatMoney(order.shippingWithTax, currency)
                    )
                  ) : (
                    formatMoney(m.priceWithTax, currency)
                  ),
              }))}
            />
          )}
          <Button
            type="button"
            size="lg"
            block
            disabled={!deliveryDone || pendingMethodId !== null}
            onClick={() => setSearchParams({ step: 'review' })}
            trailingIcon={<ArrowRight className="h-4 w-4" />}
          >
            Continue to review
          </Button>
        </div>
      </CheckoutSection>

      <CheckoutSection
        index={3}
        title="Gift, nothing to pay"
        summary={free ? 'Your voucher covers the combo and the delivery.' : 'This order still shows an amount to pay. Please contact us.'}
        complete={deliveryDone && free}
        open={false}
        locked
      />

      <CheckoutSection index={4} title="Review and confirm" complete={false} open={step === 'review'} locked={!deliveryDone}>
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <ReviewCard icon={<Gift />} title="Your gift">
              <div className="flex items-center gap-3">
                <img src={thumb(combo?.featuredAsset?.preview)} alt="" className="h-12 w-12 shrink-0 rounded-[10px] bg-white object-contain p-1 ring-1 ring-ink-100" />
                <div className="min-w-0">
                  <p className="font-semibold text-ink-950">{combo?.productVariant.name}</p>
                  <p className="text-small text-ink-600">
                    Lucky draw voucher applied
                  </p>
                </div>
              </div>
            </ReviewCard>
            <ReviewCard icon={<Truck />} title="Delivery and payment">
              <p className="font-semibold text-ink-950">
                {method?.name} · {delivery}
              </p>
              <p className="text-small text-ink-600">
                Gift, nothing to pay · Total <span className="ds-tabular font-semibold text-ink-900">{formatMoney(order.totalWithTax, currency)}</span>
              </p>
            </ReviewCard>
            <ReviewCard icon={<UserRound />} title="From (the winner)">
              <p className="font-semibold text-ink-950">{real(winner?.fullName)}</p>
              <p className="text-small text-ink-600">{order.customer?.emailAddress}</p>
              {real(winner?.phoneNumber) && <p className="text-small text-ink-600">{winner?.phoneNumber}</p>}
            </ReviewCard>
            <ReviewCard icon={<MapPin />} title="To (the recipient in Nepal)">
              <p className="font-semibold text-ink-950">{real(recipient?.fullName)}</p>
              <p className="text-small text-ink-600">{real(recipient?.phoneNumber)}</p>
              <address className="mt-1 text-small not-italic text-ink-600">{recipientLines(recipient, areaNames).join(', ')}</address>
              {order.customFields?.orderNotes && <p className="mt-1 text-small italic text-ink-600">&ldquo;{order.customFields.orderNotes}&rdquo;</p>}
            </ReviewCard>
          </div>

          <p className="flex items-start gap-2 text-small text-ink-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" aria-hidden="true" />
            Confirming uses your one-time voucher. After that, the gift and the recipient can&rsquo;t be changed here.
          </p>
          {!free && (
            <Alert tone="danger" title="This gift order isn’t free">
              The order still shows an amount to pay, so it can&rsquo;t be placed as a gift. Please contact us.
            </Alert>
          )}
          {place.data && !place.data.ok && place.data.message && (
            <Alert tone="danger" title="We couldn’t place your gift">
              {place.data.message}
            </Alert>
          )}
          <Button
            type="button"
            variant="flame"
            size="lg"
            block
            disabled={!free}
            loading={place.state !== 'idle'}
            onClick={() => place.submit({ intent: 'placeGiftOrder' }, { method: 'post', action: '/api/lucky-draw' })}
            leadingIcon={<Gift className="h-5 w-5" />}
          >
            Confirm and send my gift
          </Button>
        </div>
      </CheckoutSection>
    </div>
  );
}
