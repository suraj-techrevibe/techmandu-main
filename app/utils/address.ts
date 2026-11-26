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
