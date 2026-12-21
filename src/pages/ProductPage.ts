import type { Locator, Page, Response } from '@playwright/test';
import { parseMoney } from '@utils/money';
import { BasePage } from './BasePage';

/** Product detail page (`/product/{id}`). */
export class ProductPage extends BasePage {
  protected readonly path = '/product';

  private readonly nameHeading: Locator;
  private readonly unitPriceLabel: Locator;
  private readonly categoryLabel: Locator;
  private readonly brandLabel: Locator;
  private readonly quantityInput: Locator;
  private readonly addToCartButton: Locator;
  private readonly addToFavouritesButton: Locator;
  private readonly outOfStockNotice: Locator;
  private readonly notFoundMessage: Locator;
  private readonly relatedProductTiles: Locator;

  constructor(page: Page) {
    super(page);
    this.nameHeading = page
      .getByRole('heading', { level: 1 })
      .and(page.getByTestId('product-name'));
    this.unitPriceLabel = page.getByTestId('unit-price');
    this.categoryLabel = page.getByLabel('category', { exact: true });
    this.brandLabel = page.getByLabel('brand', { exact: true });
    this.quantityInput = page.getByTestId('quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.addToFavouritesButton = page.getByTestId('add-to-favorites');
    this.outOfStockNotice = page.getByTestId('out-of-stock');
    // Only the related products are links holding a product name on this page.
    this.relatedProductTiles = page
      .getByRole('link')
      .filter({ has: page.getByTestId('product-name') });
    this.notFoundMessage = page.getByText(/not (be )?found|does not exist|no longer available/i);
  }

  protected override async waitUntilReady(): Promise<void> {
    await this.nameHeading.waitFor();
  }

  /**
   * Waits until the product photo is loaded and decoded: shoppers can use the page before,
   * but a capture would show a broken image. Fails if the photo cannot be decoded.
   */
  protected override async settleForCapture(): Promise<void> {
    const photo = this.page.getByRole('figure').getByRole('img');
    await photo.evaluate((image) => (image as HTMLImageElement).decode());
  }

  /**
   * Masks the product name (unique per test product) and the related products (other
   * products of the shared catalog). The capture stays the viewport: below it, the related
   * products section grows with whatever other scenarios publish in the same category.
   */
  protected override dynamicAreas(): Locator[] {
    return [this.nameHeading, this.relatedProductTiles];
  }

  /** Opens the detail page of the given product. */
  async openProduct(productId: string): Promise<void> {
    await this.visit(productId);
    await this.waitUntilReady();
  }

  /**
   * Navigates to the page of any product id, existing or not, and waits until the app has
   * received the product from the API, whatever the answer.
   */
  async visit(productId: string): Promise<void> {
    const productLoaded = this.page.waitForResponse(
      (response: Response) =>
        response.request().method() === 'GET' &&
        new URL(response.url()).pathname === `/products/${productId}`,
    );
    await this.page.goto(`${this.path}/${encodeURIComponent(productId)}`);
    await productLoaded;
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
  async productName(): Promise<string> {
    await this.waitUntilReady();
    return (await this.nameHeading.innerText()).trim();
  }

  /** Unit price of the displayed product. */
  async unitPrice(): Promise<number> {
    return parseMoney(await this.unitPriceLabel.innerText());
  }

  /** Category label of the displayed product. */
  async category(): Promise<string> {
    return (await this.categoryLabel.innerText()).trim();
  }

  /** Brand label of the displayed product. */
  async brand(): Promise<string> {
    return (await this.brandLabel.innerText()).trim();
  }

  /** Quantity field, exposed for web-first assertions on its value. */
  get quantity(): Locator {
    return this.quantityInput;
  }

  /** "Add to cart" button, exposed for assertions on its state. */
  get addToCartControl(): Locator {
    return this.addToCartButton;
  }

  /** "Out of stock" notice, shown instead of the stock-dependent controls. */
  get outOfStock(): Locator {
    return this.outOfStockNotice;
  }

  /** Message telling the shopper that the requested product cannot be found. */
  get notFound(): Locator {
    return this.notFoundMessage;
  }

  /** Types a quantity as a shopper would, then leaves the field so that it is validated. */
  async typeQuantity(quantity: string): Promise<void> {
    await this.quantityInput.fill(quantity);
    await this.quantityInput.blur();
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

  /** Asks to add the product to the shopper's favourites. */
  async addToFavourites(): Promise<void> {
    await this.addToFavouritesButton.click();
  }
}
