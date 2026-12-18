import type { Locator, Page } from '@playwright/test';
import { Header } from '@components/Header';
import { Toast } from '@components/Toast';

/**
 * Common behaviour shared by every Page Object.
 *
 * Page Objects expose business actions (`open()`, `searchFor()`), state queries
 * (`productNames()`) and, where a Then step needs a web-first assertion, read-only
 * locators. They never assert: verification belongs to `Then` steps.
 */
export abstract class BasePage {
  /** Path of the page relative to `baseURL`, e.g. `/auth/login`. */
  protected abstract readonly path: string;

  /** Navigation bar, present on every page. */
  readonly header: Header;
  /** Notifications raised by user actions. */
  readonly toast: Toast;
  /** Main heading of pages that declare one (`data-test="page-title"`). */
  readonly heading: Locator;

  constructor(protected readonly page: Page) {
    this.header = new Header(page);
    this.toast = new Toast(page);
    this.heading = page.getByTestId('page-title');
  }

  /** Navigates to the page and waits until it is ready for interaction. */
  async open(): Promise<void> {
    await this.page.goto(this.path);
    await this.waitUntilReady();
  }

  /** Whether the browser currently displays this page (path match, query ignored). */
  isCurrent(): boolean {
    return new URL(this.page.url()).pathname === this.path;
  }

  /** Current page title. */
  async title(): Promise<string> {
    return this.page.title();
  }

  /**
   * Waits for the element proving the page is usable. Pages override it with a
   * meaningful locator; implementations rely on auto-waiting, never on fixed timeouts.
   */
  protected async waitUntilReady(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }
}
