import type { Page } from '@playwright/test';

/**
 * Common behaviour shared by every Page Object.
 *
 * Page Objects expose business actions (`open()`, `searchFor()`) and state queries
 * (`productNames()`), never assertions: verification belongs to `Then` steps.
 */
export abstract class BasePage {
  /** Path of the page relative to `baseURL`, e.g. `/auth/login`. */
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  /** Navigates to the page and waits for the document to be ready. */
  async open(): Promise<void> {
    await this.page.goto(this.path);
    await this.waitUntilReady();
  }

  /** Current page title. */
  async title(): Promise<string> {
    return this.page.title();
  }

  /**
   * Hook for pages that need to wait for a specific element before being usable.
   * Must rely on auto-waiting locators, never on fixed timeouts.
   */
  protected async waitUntilReady(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }
}
