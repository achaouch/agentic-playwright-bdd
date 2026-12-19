import type { Locator, Page } from '@playwright/test';
import { parseMoney } from '@utils/money';
import { BasePage } from './BasePage';

/** Product detail page (`/product/{id}`). */
export class ProductPage extends BasePage {
  protected readonly path = '/product';

  private readonly nameHeading: Locator;
  private readonly unitPriceLabel: Locator;
  private readonly quantityInput: Locator;
  private readonly addToCartButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameHeading = page
      .getByRole('heading', { level: 1 })
      .and(page.getByTestId('product-name'));
    this.unitPriceLabel = page.getByTestId('unit-price');
    this.quantityInput = page.getByTestId('quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
  }

  protected override async waitUntilReady(): Promise<void> {
    await this.nameHeading.waitFor();
  }

  /** Opens the detail page of the given product. */
  async openProduct(productId: string): Promise<void> {
    await this.page.goto(`${this.path}/${encodeURIComponent(productId)}`);
    await this.waitUntilReady();
  }

  override isCurrent(): boolean {
    return new URL(this.page.url()).pathname.startsWith(`${this.path}/`);
  }

  /** Id of the displayed product, read from the URL once the page has rendered. */
  async productId(): Promise<string> {
    await this.waitUntilReady();
    const id = new URL(this.page.url()).pathname.split('/').pop();
    if (!id) throw new Error(`Not on a product page: ${this.page.url()}`);
    return id;
  }

  /** Name of the displayed product. */
  async name(): Promise<string> {
    await this.waitUntilReady();
    return (await this.nameHeading.innerText()).trim();
  }

  /** Unit price of the displayed product. */
  async unitPrice(): Promise<number> {
    return parseMoney(await this.unitPriceLabel.innerText());
  }

  /**
   * Adds the given quantity of the product to the cart and waits until the server has
   * recorded it (`POST /carts/{id}`), so a following navigation cannot abort the update.
   */
  async addToCart(quantity = 1): Promise<void> {
    await this.quantityInput.fill(String(quantity));
    const added = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /^\/carts\/[^/]+$/.test(new URL(response.url()).pathname),
    );
    await this.addToCartButton.click();
    await added;
  }
}
