import { useField, ValidatedForm } from '@rvf/react-router';
import { withZod } from '@rvf/zod';
import { ArrowRight, Check, MapPin, PencilLine, Plus } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode, type SelectHTMLAttributes } from 'react';
import { useFetcher, useSearchParams } from 'react-router';
import { Alert, Button, Checkbox, RadioCards } from '~/components/ds';
import { FormInput, NativeSelect } from '~/components/pagoda/page';
import type {
  ActiveCustomerAddressesQuery,
  AvailableCountriesQuery,
  OrderDetailFragment,
} from '~/generated/graphql';
import { cn } from '~/lib/utils';
import { ActiveOrderFetcherReturnType, CHECKOUT_STEPS, Province, StepTypes } from '~/types';
import { appendAddressFields, hasAddressValue } from '~/utils/address';
import {
  CustomerForOrderSchema,
  REQUIRED_SHIPPING_ADDRESS_FIELDS,
  ShippingAdressFormSchema,
} from '~/utils/validation';

type Addresses = NonNullable<NonNullable<ActiveCustomerAddressesQuery['activeCustomer']>['addresses']>;
type OrderAddress = OrderDetailFragment['shippingAddress'];

/* ------------------------------------------------------------ Section */

/**
 * One step of the shipping page. Done steps collapse to a one-line summary
 * with an Edit action; the open step shows its form.
 */
export function CheckoutSection({
  index,
  title,
  summary,
  complete,
  open,
  locked,
  onEdit,
  badge,
  children,
}: {
  index: number;
  title: string;
  summary?: ReactNode;
  complete: boolean;
  open: boolean;
  locked?: boolean;
  onEdit?: () => void;
  badge?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`step-${index}`}
      className={cn(
        'rounded-card bg-white ring-1 transition-[box-shadow] duration-base ease-out-expo',
        open ? 'shadow-e2 ring-ink-200' : 'shadow-e1 ring-ink-100',
      )}
    >
      <div className="flex items-start gap-3.5 p-5 sm:gap-4 sm:p-6">
        <span
          className={cn(
            'ds-tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-small font-bold transition-colors duration-slow',
            complete && !open && 'bg-brand-700 text-white',
            open && 'bg-white text-brand-700 shadow-[0_0_0_2px_theme(colors.brand.700),0_0_0_6px_theme(colors.brand.100)]',
            !complete && !open && 'bg-ink-100 text-ink-500',
          )}
        >
          {complete && !open ? <Check className="h-4 w-4 animate-pop" strokeWidth={3} /> : index}
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <h2 id={`step-${index}`} className={cn('font-display text-title', open || complete ? 'text-ink-950' : 'text-ink-500')}>
            {title}
          </h2>
          {!open && summary && <div className="mt-1 text-small text-ink-600 [overflow-wrap:anywhere]">{summary}</div>}
        </div>
        {badge}
        {!open && complete && onEdit && !locked && (
          <Button type="button" variant="ghost" size="sm" onClick={onEdit} className="-mr-2 -mt-1 h-10" leadingIcon={<PencilLine className="h-4 w-4" />}>
            Edit
          </Button>
        )}
      </div>
      {open && <div className="animate-rise px-5 pb-5 sm:px-6 sm:pb-6 sm:pl-[72px]">{children}</div>}
    </section>
  );
}

/* --------------------------------------------------------- RVF select */

export function AddressSelect({
  name,
  label,
  placeholder,
  defaultValue,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { name: string; label: string; placeholder?: string }) {
  const field = useField(name);
  return (
    <NativeSelect
      label={label}
      error={field.error() ?? undefined}
      {...field.getInputProps({ id: `${name}-${label}`, ...rest })}
      name={name}
      defaultValue={defaultValue}
    >
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {children}
    </NativeSelect>
  );
}

/* ------------------------------------------------------- Area lookup */

/** Area ids (stored in streetLine1) resolved back to their names, for display. */
export function useAreaNames(deliveryAreas: Province[]) {
  return useMemo(() => {
    const map = new Map<string, string>();
    for (const p of deliveryAreas ?? []) for (const c of p.cities ?? []) for (const a of c.areas ?? []) map.set(a.id, a.name);
    return map;
  }, [deliveryAreas]);
}

export function formatAddress(
  address: { fullName?: string | null; streetLine1?: string | null; city?: string | null; province?: string | null; countryCode?: string | null; phoneNumber?: string | null } | null | undefined,
  areaNames?: Map<string, string>,
) {
  if (!address) return '';
  const street = address.streetLine1 ? areaNames?.get(address.streetLine1) ?? address.streetLine1 : null;
  return [address.fullName, street, address.city, address.province, address.phoneNumber]
    .filter(hasAddressValue)
    .filter((v) => v !== 'default')
    .join(', ');
}

/* ---------------------------------------------------- Customer form */

export function CustomerForm({ activeOrder }: { activeOrder: OrderDetailFragment }) {
  const [, setSearchParams] = useSearchParams();
  const fetcher = useFetcher<ActiveOrderFetcherReturnType>();
  const customer = activeOrder?.customer;
  const isSubmitting = fetcher.state !== 'idle';

  useEffect(() => {
    if (fetcher.data && !fetcher.data?.errorMessage) {
      setSearchParams({ step: CHECKOUT_STEPS.BILLING }, { preventScrollReset: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetcher.data]);

  return (
    <ValidatedForm validator={withZod(CustomerForOrderSchema)} method="post" action="/api/active-order" fetcher={fetcher} className="space-y-4">
      <input type="hidden" name="action" value="setOrderCustomer" />
      <FormInput
        name="emailAddress"
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        defaultValue={customer?.emailAddress ?? ''}
        hint="We'll send your order confirmation here."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput name="firstName" label="First name" autoComplete="given-name" defaultValue={customer?.firstName ?? ''} />
        <FormInput name="lastName" label="Last name" autoComplete="family-name" defaultValue={customer?.lastName ?? ''} />
      </div>
      {fetcher.data?.errorMessage && (
        <Alert tone="danger" title="We couldn't save your details">
          {fetcher.data.errorMessage}
        </Alert>
      )}
      <Button type="submit" size="lg" block loading={isSubmitting} trailingIcon={<ArrowRight className="h-4 w-4" />}>
        Continue to billing
      </Button>
    </ValidatedForm>
  );
}

/* ----------------------------------------------------- Address form */

function sameAddress(a: NonNullable<OrderAddress>, b: NonNullable<OrderAddress>) {
  return a.fullName === b.fullName && a.streetLine1 === b.streetLine1 && a.city === b.city && a.phoneNumber === b.phoneNumber;
}

/**
 * Billing and shipping share this form. Signed-in customers pick a saved
 * address first; "Use a new address" opens the full form.
 */
export function AddressStep({
  formAction,
  nextStep,
  address,
  fallbackAddress,
  addresses,
  availableCountries,
  activeOrder,
  deliveryAreas,
  submitLabel,
  canSave = false,
}: {
  formAction: 'setOrderBillingAddress' | 'setCheckoutShipping';
  /** Signed in: offer to save the address as the account's default. */
  canSave?: boolean;
  nextStep: StepTypes;
  address?: OrderAddress;
  /** Shipping only: the billing address, for "same as billing". */
  fallbackAddress?: OrderAddress;
  addresses?: Addresses | null;
  availableCountries: AvailableCountriesQuery['availableCountries'];
  activeOrder?: OrderDetailFragment;
  deliveryAreas: Province[];
  submitLabel: string;
}) {
  const [, setSearchParams] = useSearchParams();
  const fetcher = useFetcher<ActiveOrderFetcherReturnType>();
  const isSubmitting = fetcher.state !== 'idle';
  const areaNames = useAreaNames(deliveryAreas);
  const hasSaved = !!addresses && addresses.length > 0;
  const isBilling = formAction === 'setOrderBillingAddress';

  const [selectedAddressIndex, setSelectedAddressIndex] = useState(() => {
    if (address && addresses) {
      const matchedIndex = addresses.findIndex(
        (a) =>
          a.fullName === address.fullName &&
          a.country.code === address.countryCode &&
          a.city === address.city &&
          a.streetLine1 === address.streetLine1,
      );
      if (matchedIndex >= 0) return matchedIndex;
    }
    // Otherwise start on the account's default for this step.
    const defaultIndex = addresses?.findIndex((a) => (isBilling ? a.defaultBillingAddress : a.defaultShippingAddress)) ?? -1;
    return Math.max(defaultIndex, 0);
  });
  const [manual, setManual] = useState(false);
  // Saved addresses: start on the default delivery address. Guests: most
  // deliver to their billing address, so start with "same as billing" ticked.
  const [sameAsBilling, setSameAsBilling] = useState(
    () => !hasSaved && !!fallbackAddress?.streetLine1 && (!address?.streetLine1 || sameAddress(address, fallbackAddress)),
  );
  const [saveAsDefault, setSaveAsDefault] = useState(true);
  const [makeDefault, setMakeDefault] = useState(false);
  const selectedSaved = addresses?.[selectedAddressIndex];
  const selectedIsDefault = !!selectedSaved && (isBilling ? selectedSaved.defaultBillingAddress : selectedSaved.defaultShippingAddress);
  const defaultLabel = isBilling ? 'billing' : 'delivery';

  const [province, setProvince] = useState<string | undefined>(address?.province ?? '');
  const [city, setCity] = useState<string | undefined>(address?.city ?? '');
  const [area, setArea] = useState<string | undefined>(address?.streetLine1 ?? '');

  const cities = useMemo(() => {
    if (!province) return [];
    return deliveryAreas.find((p) => p.name === province)?.cities ?? [];
  }, [province, deliveryAreas]);

  const areas = useMemo(() => {
    if (!city || !cities) return [];
    return cities.find((c) => c.name === city)?.areas ?? [];
  }, [city, cities]);

  useEffect(() => {
    if (address?.province) setProvince(address.province);
    if (address?.city) setCity(address.city);
    if (address?.streetLine1) setArea(address.streetLine1);
  }, [address]);

  useEffect(() => {
    if (fetcher.data && !fetcher.data?.errorMessage) {
      setSearchParams({ step: nextStep }, { preventScrollReset: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetcher.data]);

  const submitAddress = (source: Record<string, unknown>, countryCode?: string, defaultAddressId?: string) => {
    const formData = new FormData();
    formData.append('action', formAction);
    if (countryCode) formData.append('countryCode', countryCode);
    if (defaultAddressId) formData.append('defaultAddressId', defaultAddressId);
    appendAddressFields(formData, source);
    fetcher.submit(formData, { method: 'post', action: '/api/active-order' });
  };

  const error = fetcher.data?.errorMessage ? (
    <Alert tone="danger" title="We couldn't save this address">
      {fetcher.data.errorMessage}
    </Alert>
  ) : null;

  const submitButton = (onClick?: () => void) => (
    <Button
      type={onClick ? 'button' : 'submit'}
      onClick={onClick}
      size="lg"
      block
      loading={isSubmitting}
      trailingIcon={<ArrowRight className="h-4 w-4" />}
    >
      {submitLabel}
    </Button>
  );

  const fullNameDefault =
    address?.fullName ||
    [activeOrder?.customer?.firstName, activeOrder?.customer?.lastName].filter(Boolean).join(' ') ||
    '';

  let body: ReactNode;
  if (fallbackAddress && sameAsBilling) {
    body = (
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-control bg-ink-50 p-4 text-small text-ink-700 ring-1 ring-ink-100">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" />
          {formatAddress(fallbackAddress, areaNames)}
        </div>
        {error}
        {submitButton(() => fallbackAddress && submitAddress(fallbackAddress))}
      </div>
    );
  } else if (hasSaved && !manual) {
    body = (
      <div className="space-y-4">
        <RadioCards
          aria-label="Saved addresses"
          value={String(selectedAddressIndex)}
          onValueChange={(v) => setSelectedAddressIndex(Number(v))}
          className="sm:grid-cols-2"
          options={addresses!.map((a, i) => ({
            value: String(i),
            label: a.fullName || 'Saved address',
            description: [areaNames.get(a.streetLine1) ?? a.streetLine1, a.streetLine2, a.city, a.province, a.phoneNumber]
              .filter(hasAddressValue)
              .join(', '),
          }))}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => setManual(true)} leadingIcon={<Plus className="h-4 w-4" />} className="h-10">
          Add a new address
        </Button>
        {!selectedIsDefault && (
          <Checkbox
            id={`${formAction}-make-default`}
            checked={makeDefault}
            onCheckedChange={(v) => setMakeDefault(v === true)}
            label={`Make this my default ${defaultLabel} address`}
          />
        )}
        {error}
        {submitButton(() => {
          if (selectedSaved)
            submitAddress(selectedSaved, selectedSaved.country.code, makeDefault && !selectedIsDefault ? selectedSaved.id : undefined);
        })}
      </div>
    );
  } else {
    body = (
      <ValidatedForm validator={withZod(ShippingAdressFormSchema)} fetcher={fetcher} method="post" action="/api/active-order" className="space-y-4">
        <input type="hidden" name="action" value={formAction} />
        {hasSaved && (
          <Button type="button" variant="link" size="sm" onClick={() => setManual(false)}>
            Choose a saved address instead
          </Button>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput name="fullName" label="Full name" autoComplete="name" defaultValue={fullNameDefault} />
          <FormInput
            name="phoneNumber"
            label="Phone number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            defaultValue={address?.phoneNumber && address.phoneNumber !== 'default' ? address.phoneNumber : ''}
          />
          <FormInput
            name="company"
            label="Company"
            optional={!REQUIRED_SHIPPING_ADDRESS_FIELDS.includes('company')}
            autoComplete="organization"
            defaultValue={address?.company && address.company !== 'default' ? address.company : ''}
            fieldClassName="sm:col-span-2"
          />
          <AddressSelect name="countryCode" label="Country" autoComplete="country" defaultValue={address?.countryCode ?? availableCountries[0]?.code}>
            {availableCountries?.map((c) => (
              <option value={c.code} key={c.id}>
                {c.name}
              </option>
            ))}
          </AddressSelect>
          <AddressSelect
            name="province"
            label="Province"
            autoComplete="address-level1"
            value={province}
            onChange={(e) => {
              setProvince(e.target.value);
              setCity('');
              setArea('');
            }}
            placeholder="Select province"
          >
            {deliveryAreas?.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </AddressSelect>
          <AddressSelect
            name="city"
            label="City"
            autoComplete="address-level2"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setArea('');
            }}
            placeholder={province ? 'Select city' : 'Choose a province first'}
            disabled={!province}
          >
            {cities?.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </AddressSelect>
          <AddressSelect
            name="streetLine1"
            label="Area"
            autoComplete="address-level3"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder={city ? 'Select your area' : 'Choose a city first'}
            disabled={!city}
          >
            {areas?.map((a) => (
              <option value={a.id} key={a.id}>
                {a.name}
              </option>
            ))}
          </AddressSelect>
        </div>
        {canSave && (
          <>
            {saveAsDefault && <input type="hidden" name="saveAsDefault" value="1" />}
            <Checkbox
              id={`${formAction}-save-default`}
              checked={saveAsDefault}
              onCheckedChange={(v) => setSaveAsDefault(v === true)}
              label={`Save as my default ${defaultLabel} address`}
              description="We'll fill it in for you next time."
            />
          </>
        )}
        {error}
        {submitButton()}
      </ValidatedForm>
    );
  }

  return (
    <div className="space-y-4">
      {fallbackAddress && (
        <div className="rounded-control p-3 ring-1 ring-ink-100 transition-colors has-[[data-state=checked]]:bg-brand-50/50 has-[[data-state=checked]]:ring-brand-200">
          <Checkbox
            id="sameAsBilling"
            checked={sameAsBilling}
            onCheckedChange={(v) => setSameAsBilling(v === true)}
            label="Same as billing address"
            description="Deliver to the address you just entered."
          />
        </div>
      )}
      {body}
    </div>
  );
}
