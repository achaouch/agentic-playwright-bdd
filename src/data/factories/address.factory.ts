import type { z } from 'zod';
import type { AddressSchema } from '@api/schemas';
import { COUNTRIES, COUNTRY_CODES, type CountryCode } from '../static/countries';
import { faker } from '../faker';

export type Address = { [K in keyof z.infer<typeof AddressSchema>]: string };

/**
 * Builds a complete, valid postal address within the API field limits.
 * The postal code matches the format the API enforces for the chosen country.
 */
export function buildAddress(
  overrides: Partial<Omit<Address, 'country'>> & { country?: CountryCode } = {},
): Address {
  const country = overrides.country ?? faker.helpers.arrayElement(COUNTRY_CODES);
  return {
    street: faker.location.street().slice(0, 70),
    house_number: faker.location.buildingNumber().slice(0, 10),
    city: faker.location.city().slice(0, 40),
    state: faker.location.state().slice(0, 40),
    postal_code: faker.helpers.fromRegExp(COUNTRIES[country].postalCode),
    ...overrides,
    country,
  };
}
