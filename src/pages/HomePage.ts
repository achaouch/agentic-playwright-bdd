import type { Locator, Page, Response } from '@playwright/test';
import { ProductCard } from '@components/ProductCard';
import type { SortLabel } from '@data/static/catalog';
import { parseMoney } from '@utils/money';
import { BasePage } from './BasePage';

/** Catalog API calls whose response re-renders the product grid. */
const isProductListing = (response: Response): boolean =>
  /^\/products(\/search)?$/.test(new URL(response.url()).pathname);

/** Storefront: product grid with search, filters, sorting and pagination. */
export class HomePage extends BasePage {
  protected readonly path = '/';

  private readonly productTiles: Locator;
  private readonly nameLabels: Locator;
  private readonly priceLabels: Locator;
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;
  private readonly sortSelect: Locator;
  private readonly filtersToggle: Locator;
  private readonly noResultsMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.productTiles = page.getByRole('link').filter({ has: page.getByTestId('product-name') });
    this.nameLabels = this.productTiles.getByTestId('product-name');
    this.priceLabels = this.productTiles.getByTestId('product-price');
    this.searchInput = page.getByTestId('search-query');
    this.searchButton = page.getByTestId('search-submit');
    this.sortSelect = page.getByTestId('sort');
    this.filtersToggle = page.getByRole('button', { name: 'Filters' });
    this.noResultsMessage = page.getByTestId('no-results');
  }

  protected override async waitUntilReady(): Promise<void> {
    // Justified: the first rendered tile is the signal that the catalog has loaded.
    // eslint-disable-next-line playwright/no-nth-methods
    await this.productTiles.first().waitFor();
  }

  /** The product grid shows the shared, mutable catalog: its tiles are masked. */
  protected override dynamicAreas(): Locator[] {
    return [this.productTiles];
  }

  /** Product tiles of the current page, exposed for web-first assertions. */
  get products(): Locator {
    return this.productTiles;
  }

  /** Product names of the current page, in display order (for web-first assertions). */
  get productNameLabels(): Locator {
    return this.nameLabels;
  }

  /** "There are no products found." message. */
  get noResults(): Locator {
    return this.noResultsMessage;
  }

  /** Product tiles of the current page, in display order. */
  async productCards(): Promise<ProductCard[]> {
    return (await this.productTiles.all()).map((tile) => new ProductCard(tile));
  }

  /** Names of the products of the current page, in display order. */
  async productNames(): Promise<string[]> {
    return (await this.nameLabels.allInnerTexts()).map((name) => name.trim());
  }

  /** Prices of the products of the current page, in display order. */
  async productPrices(): Promise<number[]> {
    return (await this.priceLabels.allInnerTexts()).map(parseMoney);
  }

  /** Searches the catalog and waits for the results to be fetched. */
  async searchFor(text: string): Promise<void> {
    await this.showFilters();
    await this.searchInput.fill(text);
    await this.whileReloadingProducts(() => this.searchButton.click());
  }

  /** Ticks the filter checkbox of a category (any level of the category tree). */
  async filterByCategory(category: string): Promise<void> {
    await this.tickFilter(category);
  }

  /** Ticks the filter checkbox of a brand. */
  async filterByBrand(brand: string): Promise<void> {
    await this.tickFilter(brand);
  }

  /** Sorts the catalog with one of the options of the sort dropdown. */
  async sortBy(option: SortLabel): Promise<void> {
    await this.showFilters();
    await this.whileReloadingProducts(async () => {
      await this.sortSelect.selectOption({ label: option });
    });
  }

  /** Navigates to the given page of results with the pagination control. */
  async goToPage(pageNumber: number): Promise<void> {
    await this.whileReloadingProducts(() =>
      this.page.getByRole('button', { name: `Page-${String(pageNumber)}`, exact: true }).click(),
    );
  }

  /** Opens the detail page of the first product listed; returns its name. */
  async openFirstProduct(): Promise<string> {
    // Justified: "the first result" is the business intent of the calling step.
    // eslint-disable-next-line playwright/no-nth-methods
    const card = new ProductCard(this.productTiles.first());
    const name = await card.name();
    await card.open();
    return name;
  }

  private async tickFilter(label: string): Promise<void> {
    await this.showFilters();
    await this.whileReloadingProducts(() =>
      this.page.getByRole('checkbox', { name: label, exact: true }).check(),
    );
  }

  /** On small viewports search, sort and filters are collapsed behind a "Filters" toggle. */
  private async showFilters(): Promise<void> {
    if (await this.sortSelect.isVisible()) return;
    await this.filtersToggle.click();
    await this.sortSelect.waitFor({ state: 'visible' });
  }

  private async whileReloadingProducts(action: () => Promise<void>): Promise<void> {
    const reloaded = this.page.waitForResponse(isProductListing);
    await action();
    await reloaded;
  }
}
