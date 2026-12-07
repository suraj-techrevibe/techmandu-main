import { z } from 'zod';
import { OrderDetailFragment } from '~/generated/graphql';
import { ShippingFormData } from '~/types';

export function shippingFormDataIsValid(
  data: FormData | Record<string, string>,
): boolean {
  const shippingFormData = (
    data instanceof FormData ? Object.fromEntries<any>(data.entries()) : data
  ) as ShippingFormData;
  return !!(
    shippingFormData.streetLine1 &&
    shippingFormData.city &&
    shippingFormData.countryCode
  );
}

export function replaceEmptyString(input: string | undefined | null) {
  if (!input || input.trim().length == 0) {
    return '-';
  }
  return input;
}

/**
 * Accepts Nepali phone numbers: 10-digit mobiles (98XXXXXXXX) or 9-digit
 * landlines with area code (01XXXXXXX), optionally prefixed with +977/977.
 * Spaces, dashes and brackets are ignored.
 */
const PHONE_NUMBER_REGEX = /^(\+?977)?\d{9,10}$/;

export const phoneNumberSchema = z
  .string()
  .trim()
  .min(1, { message: 'Phone number is required' })
  .refine((value) => PHONE_NUMBER_REGEX.test(value.replace(/[\s\-()]/g, '')), {
    message: 'Please enter a valid phone number',
  });

/** International numbers (the lucky-draw winner may be abroad): 7–15 digits, optional +. */
const INTERNATIONAL_PHONE_REGEX = /^\+?\d{7,15}$/;
/**
 * The gift recipient's Nepal mobile, which the courier calls: 10 digits
 * starting with 9, optionally after +977. Stricter than PHONE_NUMBER_REGEX
 * so a winner abroad can't pass their own local number (e.g. 04XX XXX XXX).
 */
const NEPAL_MOBILE_REGEX = /^(?:\+?977)?9\d{9}$/;
const stripPhone = (value: string) => value.replace(/[\s\-()]/g, '');

/**
 * Lucky-draw gift checkout: the winner (contact, billing) and the recipient
 * in Nepal (shipping), entered separately.
 */
export const GiftDetailsSchema = z.object({
  winnerName: z.string().trim().min(1, { message: 'Please enter your full name' }).max(100),
  winnerPhone: z
    .string()
    .trim()
    .max(30)
    .optional()
    .refine((v) => !v || INTERNATIONAL_PHONE_REGEX.test(stripPhone(v)), {
      message: 'Please enter a valid phone number, with the country code',
    }),
  recipientName: z.string().trim().min(1, { message: "Please enter the recipient's full name" }).max(100),
  recipientPhone: z
    .string()
    .trim()
    .min(1, { message: "Please enter the recipient's mobile number" })
    .refine((v) => NEPAL_MOBILE_REGEX.test(stripPhone(v)), {
      message: 'Please enter a Nepal mobile number, e.g. 98XXXXXXXX or +977 98XXXXXXXX',
    }),
  // A select that's still disabled isn't submitted at all, so set the
  // "missing" message too, not only the "empty" one.
  province: z.string({ required_error: 'Please choose a province' }).min(1, { message: 'Please choose a province' }),
  city: z.string({ required_error: 'Please choose a district or city' }).min(1, { message: 'Please choose a district or city' }),
  area: z.string({ required_error: 'Please choose the municipality or area' }).min(1, { message: 'Please choose the municipality or area' }),
  ward: z
    .string()
    .trim()
    .regex(/^(?:[1-9]|[1-3]\d)$/, { message: 'Please enter the ward number, e.g. 4' }),
  tole: z.string().trim().min(1, { message: 'Please enter the street or tole' }).max(100),
  landmark: z.string().trim().max(100).optional(),
  instructions: z.string().trim().max(250, { message: 'Please keep the instructions under 250 characters' }).optional(),
});

export type GiftDetails = z.infer<typeof GiftDetailsSchema>;

export const CustomerForOrderSchema = z.object({
  emailAddress: z.string().email({ message: 'Email is invalid' }),
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
});

export const REQUIRED_SHIPPING_ADDRESS_FIELDS: (keyof Partial<
  NonNullable<OrderDetailFragment['shippingAddress']>
>)[] = [
  'fullName',
  'countryCode',
  'streetLine1',
  'province',
  'city',
  'phoneNumber',
];

export const ShippingAdressFormSchema = z.object({
  fullName: REQUIRED_SHIPPING_ADDRESS_FIELDS.includes('fullName')
    ? z.string().min(1, { message: 'Full name is required' })
    : z.string().optional(),

  countryCode: REQUIRED_SHIPPING_ADDRESS_FIELDS.includes('countryCode')
    ? z.string().min(1, { message: 'Country code is required' })
    : z.string().optional(),

  province: REQUIRED_SHIPPING_ADDRESS_FIELDS.includes('province')
    ? z.string().min(1, { message: 'Province is required' })
    : z.string().optional(),

  city: REQUIRED_SHIPPING_ADDRESS_FIELDS.includes('city')
    ? z.string().min(1, { message: 'City is required' })
    : z.string().optional(),

  streetLine1: REQUIRED_SHIPPING_ADDRESS_FIELDS.includes('streetLine1')
    ? z.string().min(1, { message: 'Please choose your area' })
    : z.string().optional(),

  phoneNumber: REQUIRED_SHIPPING_ADDRESS_FIELDS.includes('phoneNumber')
    ? phoneNumberSchema
    : z.string().optional(),

  postalCode: REQUIRED_SHIPPING_ADDRESS_FIELDS.includes('postalCode')
    ? z.string().min(1, { message: 'Postal code is required' })
    : z.string().optional(),

  streetLine2: REQUIRED_SHIPPING_ADDRESS_FIELDS.includes('streetLine2')
    ? z.string().min(1, { message: 'Street line 2 is required' })
    : z.string().optional(),

  company: REQUIRED_SHIPPING_ADDRESS_FIELDS.includes('company')
    ? z.string().min(1, { message: 'Company is required' })
    : z.string().optional(),
});
