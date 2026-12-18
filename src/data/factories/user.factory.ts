import type { RegisterUser } from '@api/schemas';
import { uniqueSuffix } from '@utils/unique';
import { faker } from '../faker';
import { buildAddress, type Address } from './address.factory';

/** A customer as the tests know it: registration payload with a complete address. */
export type CustomerData = RegisterUser & { address: Address; dob: string; phone: string };

/** Password honouring the registration policy: upper, lower, digit, symbol, ≥ 12 chars. */
export function buildPassword(): string {
  const upper = faker.string.alpha({ length: 2, casing: 'upper' });
  const lower = faker.string.alpha({ length: 6, casing: 'lower' });
  const digits = faker.string.numeric(3);
  const symbol = faker.helpers.arrayElement(['!', '@', '#', '$', '%', '&', '*']);
  return faker.helpers.shuffle(Array.from(`${upper}${lower}${digits}${symbol}`)).join('');
}

/** Unique email on a reserved domain: never reaches a real inbox, never collides in parallel. */
export function buildEmail(firstName: string, lastName: string): string {
  const local = `${firstName}.${lastName}`.toLowerCase().replace(/[^a-z0-9.]/g, '');
  return `${local}.${uniqueSuffix()}@example.com`;
}

/** Date of birth inside the accepted 18–75 years range, as `YYYY-MM-DD`. */
export function buildDateOfBirth(): string {
  return faker.date.birthdate({ mode: 'age', min: 20, max: 70 }).toISOString().slice(0, 10);
}

/** Builds a valid, unique customer ready to be registered. */
export function buildCustomer(overrides: Partial<CustomerData> = {}): CustomerData {
  const firstName = faker.person.firstName().slice(0, 40);
  const lastName = faker.person.lastName().slice(0, 20);
  return {
    first_name: firstName,
    last_name: lastName,
    email: buildEmail(firstName, lastName),
    password: buildPassword(),
    dob: buildDateOfBirth(),
    phone: faker.string.numeric(10),
    address: buildAddress(),
    ...overrides,
  };
}
