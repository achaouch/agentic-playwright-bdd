/**
 * Countries used by generated customers: ISO code (submitted value), visible label in the
 * country dropdown, and a postal-code pattern accepted by the API's per-country validation.
 * Patterns feed `faker.helpers.fromRegExp`, which ignores `\d`: use `[0-9]`.
 */
export const COUNTRIES = {
  BE: { label: 'Belgium', postalCode: /[1-9][0-9]{3}/ },
  DE: { label: 'Germany', postalCode: /[1-9][0-9]{4}/ },
  FR: { label: 'France', postalCode: /[1-9][0-9]{4}/ },
  NL: { label: 'Netherlands (the)', postalCode: /[1-9][0-9]{3}[A-RT-Z][A-Z]/ },
  US: { label: 'United States of America (the)', postalCode: /[1-9][0-9]{4}/ },
} as const satisfies Record<string, { label: string; postalCode: RegExp }>;

export type CountryCode = keyof typeof COUNTRIES;
export const COUNTRY_CODES = Object.keys(COUNTRIES) as CountryCode[];
