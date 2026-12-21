import { expect, test } from '@playwright/test';
import { PasswordSchema, RegisterUserSchema } from '@api/schemas';
import {
  aCustomer,
  buildCustomer,
  buildPassword,
  buildProduct,
  buildProductName,
  COUNTRIES,
  COUNTRY_CODES,
  STOREFRONT_DEFAULT_FILTERS,
  STOREFRONT_SEARCH_MAX_LENGTH,
  TEST_PRODUCT_PREFIX,
} from '@data/index';

test.describe('data: customer factory', () => {
  test('builds customers honouring the registration contract', () => {
    for (let i = 0; i < 50; i++) {
      const result = RegisterUserSchema.safeParse(buildCustomer());
      expect(result.error?.issues ?? []).toEqual([]);
    }
  });

  test('generates passwords honouring the password policy', () => {
    for (let i = 0; i < 200; i++) {
      expect(PasswordSchema.safeParse(buildPassword()).success).toBe(true);
    }
  });

  test('generates unique emails on a reserved domain', () => {
    const emails = Array.from({ length: 500 }, () => buildCustomer().email);
    expect(new Set(emails).size).toBe(emails.length);
    expect(emails.every((email) => email.endsWith('@example.com'))).toBe(true);
  });

  test('generates postal codes in the format of the chosen country', () => {
    for (const country of COUNTRY_CODES) {
      const { address } = aCustomer().from(country).build();
      expect(address.postal_code).toMatch(new RegExp(`^${COUNTRIES[country].postalCode.source}$`));
    }
  });

  test('generates adults within the accepted age range', () => {
    const age = (dob: string): number =>
      (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000);
    for (let i = 0; i < 50; i++) {
      const years = age(buildCustomer().dob);
      expect(years).toBeGreaterThanOrEqual(18);
      expect(years).toBeLessThanOrEqual(75);
    }
  });

  test('builder overrides only what the scenario cares about', () => {
    const customer = aCustomer().from('FR').withPassword('weak').build();
    expect(customer.address.country).toBe('FR');
    expect(customer.password).toBe('weak');
    expect(COUNTRY_CODES).toContain(customer.address.country);
    expect(RegisterUserSchema.safeParse(customer).success).toBe(false);
  });
});

test.describe('data: product factory', () => {
  const references = {
    categoryId: 'c'.repeat(26),
    brandId: 'b'.repeat(26),
    imageId: 'i'.repeat(26),
  };

  test('builds unique product names a shopper can search for', () => {
    const names = Array.from({ length: 50 }, () => buildProductName());
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) {
      expect(name.length).toBeLessThanOrEqual(STOREFRONT_SEARCH_MAX_LENGTH);
      expect(name.startsWith(`${TEST_PRODUCT_PREFIX} `)).toBe(true);
      // KI-009: a word shorter than 3 letters makes multi-word searches find nothing.
      expect(name.split(' ').every((word) => word.length >= 3)).toBe(true);
    }
  });

  test('builds products purchasable on the storefront', () => {
    const product = buildProduct(references);
    expect(product.price).toBeGreaterThanOrEqual(STOREFRONT_DEFAULT_FILTERS.priceRange[0]);
    expect(product.price).toBeLessThanOrEqual(STOREFRONT_DEFAULT_FILTERS.priceRange[1]);
    expect(product).toMatchObject({ is_rental: false, is_location_offer: false });
    expect(buildProduct(references, { price: 7 }).price).toBe(7);
  });
});
