import type { ProductInput } from '@api/schemas';
import { roundToCents } from '@utils/money';
import { uniqueSuffix } from '@utils/unique';
import { faker } from '../faker';

/** Catalog entries a new product must point to, resolved through the API at runtime. */
export interface ProductReferences {
  readonly categoryId: string;
  readonly brandId: string;
  readonly imageId: string;
}

/**
 * Prefix of every product the suite publishes. The public demo is shared: the prefix makes
 * leftovers of an interrupted run recognisable, and the fixture deletes what it creates.
 * Deliberately not a short word such as "QA": multi-word searches containing a word of
 * fewer than three letters find nothing (KI-009), which would hide the published product.
 */
export const TEST_PRODUCT_PREFIX = 'Autotest';

/** Longest query the storefront search box submits (KI-010). */
export const STOREFRONT_SEARCH_MAX_LENGTH = 40;

/**
 * Unique product name a shopper can find with the storefront search: prefix, one product
 * word and a unique suffix, e.g. `Autotest Gloves 1f0c9a7b2d3e` (≤ 40 characters).
 */
export function buildProductName(): string {
  const word = faker.commerce.product().slice(0, 12);
  return `${TEST_PRODUCT_PREFIX} ${word} ${uniqueSuffix()}`;
}

/**
 * Builds a valid, unique product, purchasable on the storefront: priced inside the default
 * 1–100 price filter, neither a rental nor a location offer.
 */
export function buildProduct(
  references: ProductReferences,
  overrides: Partial<ProductInput> = {},
): ProductInput {
  return {
    name: buildProductName(),
    description: faker.commerce.productDescription(),
    price: roundToCents(faker.number.float({ min: 5, max: 95 })),
    category_id: references.categoryId,
    brand_id: references.brandId,
    product_image_id: references.imageId,
    is_location_offer: false,
    is_rental: false,
    co2_rating: faker.helpers.arrayElement(['A', 'B', 'C', 'D', 'E'] as const),
    ...overrides,
  };
}
