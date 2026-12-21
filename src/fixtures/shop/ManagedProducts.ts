import type { CreatedProduct, ProductInput } from '@api/schemas';
import type { ToolshopApi } from '@api/ToolshopApi';
import { buildProduct, type ProductReferences } from '@data/factories/product.factory';

/**
 * Products a scenario publishes on the shared demo, deleted again when it ends.
 *
 * Setup goes through the administrator API; products created by the step under test
 * (whoever sent the request) are handed over with {@link track} so that they are
 * cleaned up too, whatever the scenario outcome.
 */
export class ManagedProducts {
  private readonly created = new Set<string>();
  private references?: ProductReferences;

  /**
   * @param adminApi API authenticated as an administrator, used for setup and cleanup.
   */
  constructor(private readonly adminApi: ToolshopApi) {}

  /** Category, brand and image a new product can point to (resolved once per scenario). */
  async productReferences(): Promise<ProductReferences> {
    if (this.references === undefined) {
      const [categories, brands, images] = await Promise.all([
        this.adminApi.catalog.categories().then((response) => response.data(200)),
        this.adminApi.catalog.brands().then((response) => response.data(200)),
        this.adminApi.catalog.images().then((response) => response.data(200)),
      ]);
      const [category] = categories;
      const [brand] = brands;
      const [image] = images;
      if (category === undefined || brand === undefined || image === undefined) {
        throw new Error('The demo catalog has no category, brand or image to build a product.');
      }
      this.references = { categoryId: category.id, brandId: brand.id, imageId: image.id };
    }
    return this.references;
  }

  /** A valid product body, not yet published. */
  async draft(overrides: Partial<ProductInput> = {}): Promise<ProductInput> {
    return buildProduct(await this.productReferences(), overrides);
  }

  /** Publishes a product as administrator (scenario setup). */
  async publish(overrides: Partial<ProductInput> = {}): Promise<CreatedProduct> {
    const product = await (
      await this.adminApi.products.create(await this.draft(overrides))
    ).data(201);
    this.track(product.id);
    return product;
  }

  /** Registers a product created elsewhere in the scenario for cleanup. */
  track(productId: string): void {
    this.created.add(productId);
  }

  /** Marks a product as already deleted by the scenario itself. */
  forget(productId: string): void {
    this.created.delete(productId);
  }

  /** Deletes every tracked product; products already gone (404) are fine. */
  async deleteAll(): Promise<void> {
    const failures: string[] = [];
    for (const productId of this.created) {
      const response = await this.adminApi.products.delete(productId);
      if (response.status !== 204 && response.status !== 404) {
        failures.push(`${productId}: HTTP ${String(response.status)}`);
      }
    }
    this.created.clear();
    if (failures.length > 0) {
      throw new Error(`Could not delete test products:\n${failures.join('\n')}`);
    }
  }
}
