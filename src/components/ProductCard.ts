import type { Locator } from '@playwright/test';
import { parseMoney } from '@utils/money';
import { BaseComponent } from './BaseComponent';

/** A product tile of the catalog grid. */
export class ProductCard extends BaseComponent {
  private readonly nameLabel: Locator;
  private readonly priceLabel: Locator;
  private readonly outOfStockLabel: Locator;

  constructor(root: Locator) {
    super(root);
    this.nameLabel = root.getByTestId('product-name');
    this.priceLabel = root.getByTestId('product-price');
    this.outOfStockLabel = root.getByTestId('out-of-stock');
  }

  /** Product name as displayed. */
  async name(): Promise<string> {
    return (await this.nameLabel.innerText()).trim();
  }

  /** Displayed unit price, as a number. */
  async price(): Promise<number> {
    return parseMoney(await this.priceLabel.innerText());
  }

  /** Whether the tile carries the "Out of stock" label. */
  async isOutOfStock(): Promise<boolean> {
    return this.outOfStockLabel.isVisible();
  }

  /** Opens the product detail page. */
  async open(): Promise<void> {
    await this.root.click();
  }
}
