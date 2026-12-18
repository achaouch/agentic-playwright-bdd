import type { Locator, Page } from '@playwright/test';
import { ProductCard } from '@components/ProductCard';
import { BasePage } from './BasePage';

/** Storefront landing page listing the product catalog. */
export class HomePage extends BasePage {
  protected readonly path = '/';

  private readonly productTiles: Locator;

  constructor(page: Page) {
    super(page);
    this.productTiles = page.getByRole('link').filter({ has: page.getByTestId('product-name') });
  }

  protected override async waitUntilReady(): Promise<void> {
    // Justified: the first rendered tile is the signal that the catalog has loaded.
    // eslint-disable-next-line playwright/no-nth-methods
    await this.productTiles.first().waitFor();
  }

  /** Product tiles of the current page, exposed for web-first assertions. */
  get products(): Locator {
    return this.productTiles;
  }

  /** Product tiles of the current page, in display order. */
  async productCards(): Promise<ProductCard[]> {
    return (await this.productTiles.all()).map((tile) => new ProductCard(tile));
  }

  /** Product tile with the given exact name. */
  productCard(name: string): ProductCard {
    return new ProductCard(
      this.productTiles.filter({
        has: this.page.getByTestId('product-name').getByText(name, { exact: true }),
      }),
    );
  }

  /** Names of the products on the current page, in display order. */
  async productNames(): Promise<string[]> {
    return Promise.all((await this.productCards()).map((card) => card.name()));
  }
}
