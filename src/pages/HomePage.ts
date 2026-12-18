import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Storefront landing page listing the product catalog. */
export class HomePage extends BasePage {
  protected readonly path = '/';

  private readonly productCards: Locator;
  private readonly productNameLabels: Locator;

  constructor(page: Page) {
    super(page);
    this.productCards = page.getByRole('link').filter({ has: page.getByTestId('product-name') });
    this.productNameLabels = page.getByTestId('product-name');
  }

  protected override async waitUntilReady(): Promise<void> {
    // Justified: the first rendered card is the signal that the catalog has loaded.
    // eslint-disable-next-line playwright/no-nth-methods
    await this.productNameLabels.first().waitFor();
  }

  /** Locator of the product cards, exposed for web-first assertions in Then steps. */
  get products(): Locator {
    return this.productCards;
  }

  /** Names of the products displayed on the current catalog page, in display order. */
  async productNames(): Promise<string[]> {
    return this.productNameLabels.allInnerTexts();
  }
}
