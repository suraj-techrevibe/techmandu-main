/**
 * Whether an address field holds a real value worth displaying/submitting.
 *
 * Besides null/empty values this also rejects the literal strings "null" and
 * "undefined": `FormData.append(key, null)` stringifies null, so addresses
 * submitted that way were stored with "null" in their optional fields.
 */
export function hasAddressValue(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  return trimmed !== '' && trimmed !== 'null' && trimmed !== 'undefined';
}

/**
 * Appends the address' string fields to the form data, skipping empty ones so
 * missing values are sent as absent rather than as the string "null".
 */
export function appendAddressFields(
  formData: FormData,
  address: Record<string, unknown>,
) {
  Object.entries(address).forEach(([key, value]) => {
    if (hasAddressValue(value)) {
      formData.append(key, value);
    }
  });
}

type SavedAddress = {
  fullName?: string | null;
  company?: string | null;
  streetLine1: string;
  streetLine2?: string | null;
  city?: string | null;
  province?: string | null;
  postalCode?: string | null;
  phoneNumber?: string | null;
  country: { code: string };
};

/** A saved customer address as input for an order's billing/shipping address. */
export function toOrderAddressInput(a: SavedAddress) {
  const clean = (v: unknown) => (hasAddressValue(v) ? v : undefined);
  return {
    fullName: clean(a.fullName),
    company: clean(a.company),
    streetLine1: a.streetLine1,
    streetLine2: clean(a.streetLine2),
    city: clean(a.city),
    province: clean(a.province),
    postalCode: clean(a.postalCode),
    phoneNumber: clean(a.phoneNumber),
    countryCode: a.country.code,
  };
}
