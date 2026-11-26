import { getDeliveryAreas } from '~/providers/orders/order';

/**
 * Addresses store the delivery area's id (e.g. "RNP611") in streetLine1.
 * Adds the readable `areaName` for display.
 */
export async function withAreaNames<T extends { streetLine1?: string | null }>(addresses: T[]): Promise<(T & { areaName?: string })[]> {
  if (!addresses.some((a) => a.streetLine1)) return addresses;
  const names = new Map<string, string>();
  try {
    for (const p of await getDeliveryAreas()) for (const c of p.cities ?? []) for (const a of c.areas ?? []) names.set(a.id, a.name);
  } catch {
    return addresses;
  }
  return addresses.map((a) => {
    const areaName = a.streetLine1 ? names.get(a.streetLine1) : undefined;
    return areaName ? { ...a, areaName } : a;
  });
}
