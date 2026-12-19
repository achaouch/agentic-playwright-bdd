import type { Locator, Page } from '@playwright/test';
import { CartLine } from '@components/CartLine';
import { BasePage } from './BasePage';

/** Cart, i.e. the first step of the checkout wizard (`/checkout`). */
export class CartPage extends BasePage {
  protected readonly path = '/checkout';

  private readonly lineRows: Locator;
  private readonly cartTotal: Locator;
  private readonly proceedButton: Locator;

  constructor(page: Page) {
    super(page);
    this.lineRows = page.getByRole('row').filter({ has: page.getByTestId('product-title') });
    this.cartTotal = page.getByTestId('cart-total');
    this.proceedButton = page.getByTestId('proceed-1');
  }

  protected override async waitUntilReady(): Promise<void> {
    await this.cartTotal.waitFor();
  }

  /** All product lines, exposed for web-first assertions. */
  get lines(): Locator {
    return this.lineRows;
  }

  /** Cart total label, exposed for web-first assertions. */
  get total(): Locator {
    return this.cartTotal;
  }

  /** The line of the product with the given name. */
  line(productName: string): CartLine {
    return new CartLine(
      this.lineRows.filter({
        has: this.page.getByTestId('product-title').getByText(productName, { exact: true }),
      }),
    );
  }

  /** Product names of the lines, in display order. */
  async productNames(): Promise<string[]> {
    return (await this.lineRows.getByTestId('product-title').allInnerTexts()).map((name) =>
      name.trim(),
    );
  }

  /** Moves on to the sign-in step of the checkout. */
  async proceedToCheckout(): Promise<void> {
    await this.proceedButton.click();
  }
}
