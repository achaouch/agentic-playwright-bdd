import type { ProductInput } from '@api/schemas';
import { TEST_PRODUCT_PREFIX } from '@data/factories/product.factory';
import { uniqueSuffix } from '@utils/unique';

/**
 * Presentation of the product published by the visual scenarios: fixed, so that its page
 * renders the same on every run. The name stays unique but is short enough to always fit
 * on one line, whatever its characters; its text is masked in the screenshot.
 */
export function visualProduct(): Partial<ProductInput> {
  return {
    name: `${TEST_PRODUCT_PREFIX} ${uniqueSuffix()}`,
    description:
      'Sturdy hand tool published by the visual regression scenarios. It is deleted when ' +
      'the scenario ends.',
    price: 24.99,
    co2_rating: 'B',
  };
}
