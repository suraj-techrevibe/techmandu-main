import { ValidatedForm, useFormContext } from '@rvf/react-router';
import { withZod } from '@rvf/zod';
import { CreditCard, Pencil, Phone, Trash2, Truck } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useFetcher, useNavigate, useNavigation } from 'react-router';
import { z } from 'zod';
import { Alert, Badge, Button, Sheet } from '~/components/ds';
import { FormInput, FormSelect } from '~/components/pagoda/page';
import type { Address, AvailableCountriesQuery, ErrorResult } from '~/generated/graphql';
import { cn } from '~/lib/utils';
import type { Province } from '~/types';
import { hasAddressValue } from '~/utils/address';
import { phoneNumberSchema } from '~/utils/validation';
import { addressLines } from './order';

/* ------------------------------------------------------------- Validator */

export const addressValidator = withZod(
  z.object({
    fullName: z.string().min(1, { message: 'Name is required' }),
    city: z.string().min(1, { message: 'City is required' }),
    countryCode: z.string().min(1, { message: 'Country is required' }),
    postalCode: z.string().optional(),
    province: z.string().min(1, { message: 'Province is required' }),
    streetLine1: z.string().min(1, { message: 'Area is required' }),
    streetLine2: z.string().optional(),
    phone: phoneNumberSchema,
    company: z.string().optional(),
    vat: z.string().optional(),
  }),
);

/* ----------------------------------------------------------- Address card */

type CardAddress = Pick<
  Address,
  'id' | 'fullName' | 'company' | 'streetLine1' | 'streetLine2' | 'city' | 'province' | 'postalCode' | 'phoneNumber' | 'defaultShippingAddress' | 'defaultBillingAddress'
> & { country?: { name?: string | null } | null; areaName?: string };

export function AddressCard({ address, className, style }: { address: CardAddress; className?: string; style?: React.CSSProperties }) {
  const remove = useFetcher<ErrorResult | null>();
  const setShipping = useFetcher();
  const setBilling = useFetcher();
  const [confirming, setConfirming] = useState(false);
  const deleting = remove.state !== 'idle';
  const failed = remove.state === 'idle' && remove.data && 'message' in remove.data;
  const isDefault = address.defaultShippingAddress || address.defaultBillingAddress;

  return (
    <article
      style={style}
      className={cn(
        'relative flex animate-rise flex-col rounded-card bg-white p-5 shadow-e1 ring-1 transition-[opacity,box-shadow] duration-base',
        isDefault ? 'ring-brand-200' : 'ring-ink-100',
        deleting && 'pointer-events-none opacity-50',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="min-w-0 font-display text-title text-ink-950">{address.fullName || 'Address'}</h3>
        {isDefault && (
          <div className="flex flex-wrap gap-1.5">
            {address.defaultShippingAddress && (
              <Badge tone="brand" size="sm" icon={<Truck className="h-3 w-3" />}>
                Default delivery
              </Badge>
            )}
            {address.defaultBillingAddress && (
              <Badge tone="neutral" size="sm" icon={<CreditCard className="h-3 w-3" />}>
                Default billing
              </Badge>
            )}
          </div>
        )}
      </div>

      <address className="mt-2 text-body not-italic leading-relaxed text-ink-600">
        {hasAddressValue(address.company) && <p>{address.company}</p>}
        {addressLines(address).map((l) => (
          <p key={l}>{l}</p>
        ))}
        {hasAddressValue(address.phoneNumber) && (
          <p className="mt-1.5 flex items-center gap-1.5 text-ink-700">
            <Phone className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
            <span className="ds-tabular">{address.phoneNumber}</span>
          </p>
        )}
      </address>

      {(!address.defaultShippingAddress || !address.defaultBillingAddress) && (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
          {!address.defaultShippingAddress && (
            <setShipping.Form method="post" preventScrollReset>
              <input type="hidden" name="id" value={address.id} />
              <Button type="submit" name="_action" value="setDefaultShipping" variant="link" size="sm" className="h-10" loading={setShipping.state !== 'idle'}>
                Use for delivery
              </Button>
            </setShipping.Form>
          )}
          {!address.defaultBillingAddress && (
            <setBilling.Form method="post" preventScrollReset>
              <input type="hidden" name="id" value={address.id} />
              <Button type="submit" name="_action" value="setDefaultBilling" variant="link" size="sm" className="h-10" loading={setBilling.state !== 'idle'}>
                Use for billing
              </Button>
            </setBilling.Form>
          )}
        </div>
      )}

      {failed && (
        <div className="mt-4">
          <Alert tone="danger" title="Couldn't delete this address">
            {(remove.data as ErrorResult).message}
          </Alert>
        </div>
      )}

      <div className="mt-auto pt-4">
        <div className="border-t border-ink-100 pt-4">
          {confirming ? (
            <remove.Form method="post" preventScrollReset className="flex animate-rise flex-wrap items-center justify-between gap-3">
              <input type="hidden" name="id" value={address.id} />
              <p className="text-body font-medium text-ink-900">Delete this address?</p>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" size="sm" className="h-10" onClick={() => setConfirming(false)} disabled={deleting}>
                  Keep it
                </Button>
                <Button type="submit" name="_action" value="deleteAddress" variant="danger" size="sm" className="h-10" loading={deleting}>
                  Delete
                </Button>
              </div>
            </remove.Form>
          ) : (
            <div className="flex gap-2">
              <Button asChild variant="outline" size="sm" className="h-10">
                <Link to={`/account/addresses/${address.id}`} preventScrollReset>
                  <Pencil className="h-4 w-4" />
                  Edit
                </Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-10 text-ink-600 hover:bg-danger-50 hover:text-danger-700"
                leadingIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setConfirming(true)}
              >
                Delete
              </Button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/* ----------------------------------------------------------- Address form */

const FORM_ID = 'account-address-form';

function AddressFields({
  availableCountries,
  deliveryAreas,
}: {
  availableCountries: AvailableCountriesQuery['availableCountries'];
  deliveryAreas: Province[];
}) {
  const form = useFormContext<Record<string, string>>();
  const province = form.value('province') as string | undefined;
  const city = form.value('city') as string | undefined;

  const cities = useMemo(() => deliveryAreas.find((p) => p.name === province)?.cities ?? [], [province, deliveryAreas]);
  const areas = useMemo(() => cities.find((c) => c.name === city)?.areas ?? [], [city, cities]);

  // Changing the province clears the city and area below it; changing the city clears the area.
  const prev = useRef({ province, city });
  useEffect(() => {
    if (prev.current.province !== province) {
      form.setValue('city', '');
      form.setValue('streetLine1', '');
    } else if (prev.current.city !== city) {
      form.setValue('streetLine1', '');
    }
    prev.current = { province, city };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [province, city]);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormInput name="fullName" label="Full name" autoComplete="name" />
      </div>
      <div className="sm:col-span-2">
        <FormInput name="phone" label="Phone number" type="tel" inputMode="tel" autoComplete="tel" />
      </div>
      <div className="sm:col-span-2">
        <FormSelect name="countryCode" label="Country" autoComplete="country">
          {availableCountries.length !== 1 && <option value="">Select country</option>}
          {availableCountries.map((c) => (
            <option key={c.id} value={c.code}>
              {c.name}
            </option>
          ))}
        </FormSelect>
      </div>
      <FormSelect name="province" label="Province" autoComplete="address-level1">
        <option value="">Select province</option>
        {deliveryAreas.map((p) => (
          <option key={p.id} value={p.name}>
            {p.name}
          </option>
        ))}
      </FormSelect>
      <FormSelect name="city" label="City" autoComplete="address-level2">
        <option value="">{province ? 'Select city' : 'Choose a province first'}</option>
        {cities.map((c) => (
          <option key={c.id} value={c.name}>
            {c.name}
          </option>
        ))}
      </FormSelect>
      <FormSelect name="streetLine1" label="Area" autoComplete="address-level3">
        <option value="">{city ? 'Select area' : 'Choose a city first'}</option>
        {areas.map((a) => (
          <option key={a.id} value={a.name}>
            {a.name}
          </option>
        ))}
      </FormSelect>
      <FormInput name="postalCode" label="Postal code" optional autoComplete="postal-code" inputMode="numeric" />
    </div>
  );
}

/**
 * New/edit address in a side sheet over the address book. Closing animates
 * the sheet out, then returns to the list.
 */
export function AddressSheet({
  title,
  address,
  availableCountries,
  deliveryAreas,
  saved,
}: {
  title: string;
  address?: Partial<Address>;
  availableCountries: AvailableCountriesQuery['availableCountries'];
  deliveryAreas: Province[];
  saved?: boolean;
}) {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const navigation = useNavigation();
  const submitting = navigation.state === 'submitting' && navigation.formMethod?.toLowerCase() === 'post';

  const close = () => {
    setOpen(false);
    setTimeout(() => navigate('/account/addresses', { preventScrollReset: true }), 280);
  };

  useEffect(() => {
    if (saved) close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saved]);

  const onlyCountry = availableCountries.length === 1 ? availableCountries[0].code : undefined;

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => (o ? setOpen(true) : close())}
      title={title}
      description="We deliver to the areas listed below."
      footer={
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="outline" size="lg" onClick={close} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} size="lg" loading={submitting}>
            Save address
          </Button>
        </div>
      }
    >
      {!deliveryAreas?.length ? (
        <Alert tone="warning" title="Delivery areas aren't available right now">
          Please try again in a moment.
        </Alert>
      ) : (
        <ValidatedForm
          id={FORM_ID}
          validator={addressValidator}
          method="post"
          preventScrollReset
          defaultValues={{
            fullName: address?.fullName ?? '',
            phone: address?.phoneNumber ?? '',
            countryCode: address?.country?.code ?? onlyCountry ?? '',
            province: address?.province ?? '',
            city: address?.city ?? '',
            streetLine1: address?.streetLine1 ?? '',
            postalCode: hasAddressValue(address?.postalCode) ? address.postalCode : '',
          }}
        >
          <AddressFields availableCountries={availableCountries} deliveryAreas={deliveryAreas} />
        </ValidatedForm>
      )}
    </Sheet>
  );
}
