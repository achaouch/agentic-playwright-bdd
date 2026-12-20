import type { Locator } from '@playwright/test';
import { parseMoney } from '@utils/money';
import { BaseComponent } from './BaseComponent';

/** One product line of the cart table. */
export class CartLine extends BaseComponent {
  private readonly title: Locator;
  private readonly quantityInput: Locator;
  private readonly unitPriceLabel: Locator;
  private readonly lineTotalLabel: Locator;
  private readonly removeButton: Locator;

  constructor(root: Locator) {
    super(root);
    this.title = root.getByTestId('product-title');
    this.quantityInput = root.getByRole('spinbutton');
    this.unitPriceLabel = root.getByTestId('product-price');
    this.lineTotalLabel = root.getByTestId('line-price');
    // Justified exception to the locator policy: the remove control is an <a> without
    // href, text, aria-label or data-test, so it has no role or name to target.
    // Accessibility defect reported as KI-002 (https://github.com/achaouch/agentic-playwright-bdd/issues/2).
    // eslint-disable-next-line playwright/no-raw-locators
    this.removeButton = root.locator('a.btn-danger');
  }

  /** Quantity field, exposed for web-first assertions. */
  get quantity(): Locator {
    return this.quantityInput;
  }

  /** Line total label, exposed for web-first assertions. */
  get lineTotal(): Locator {
    return this.lineTotalLabel;
  }

  /** Product name of the line. */
  async productName(): Promise<string> {
    return (await this.title.innerText()).trim();
  }

  /** Unit price of the line. */
  async unitPrice(): Promise<number> {
    return parseMoney(await this.unitPriceLabel.innerText());
  }

  /** Sets the quantity and waits until the cart has been updated server-side. */
  async changeQuantity(quantity: number): Promise<void> {
    const updated = this.page.waitForResponse(
      (response) =>
        response.url().endsWith('/product/quantity') && response.request().method() === 'PUT',
    );
    await this.quantityInput.fill(String(quantity));
    await this.quantityInput.press('Tab');
    await updated;
  }

  /** Removes the line and waits until the cart has been updated server-side. */
  async remove(): Promise<void> {
    const removed = this.page.waitForResponse(
      (response) => response.request().method() === 'DELETE' && response.url().includes('/carts/'),
    );
    await this.removeButton.click();
    await removed;
  }
}
