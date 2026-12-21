import type { Locator, Page } from '@playwright/test';
import { Header } from '@components/Header';
import { Toast } from '@components/Toast';

/** What a visual check of a page captures (see {@link BasePage.visualSnapshot}). */
export interface VisualSnapshot {
  /** Page to capture. */
  readonly page: Page;
  /** Whether to capture the whole scrollable page rather than the viewport. */
  readonly fullPage: boolean;
  /** Areas painted over: their content changes independently of the page under test. */
  readonly mask: Locator[];
}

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

  /**
   * The page as a visual check captures it. Areas whose content the demo changes on its
   * own (announcement bars, live widgets, build stamp) or that hold shared catalog data
   * are masked, so that only the layout and the static content of the page are compared.
   * Resolves once the page is fully rendered (see {@link settleForCapture}).
   */
  async visualSnapshot(): Promise<VisualSnapshot> {
    await this.settleForCapture();
    return {
      page: this.page,
      fullPage: this.capturesFullPage,
      mask: [...this.sharedDynamicAreas(), ...this.dynamicAreas()],
    };
  }

  /** Whether {@link visualSnapshot} covers the whole page; the viewport by default. */
  protected readonly capturesFullPage: boolean = false;

  /**
   * Waits for what the page renders after it is ready for interaction (e.g. images), so that
   * a capture is never taken half-rendered. Nothing by default; pages override it.
   */
  protected settleForCapture(): Promise<void> {
    return Promise.resolve();
  }

  /** Page-specific areas to mask in {@link visualSnapshot}; pages override it. */
  protected dynamicAreas(): Locator[] {
    return [];
  }

  /** Areas of the shop layout that change independently of any page. */
  private sharedDynamicAreas(): Locator[] {
    return [
      // Announcement bars at the top of every page, edited by the demo owner.
      this.page.getByTestId('notification-bar'),
      this.page.getByText('Practice Black Box Testing & Bug Hunting'),
      this.page.getByTestId('course-promo'),
      // Floating chat and live-activity widgets.
      this.page.getByTestId('chat-toggle'),
      this.page.getByTestId('live-activity-toggle'),
      // Footer build stamp ("v2.5 | Built 2026-12-14 | Angular 20.0.5"), new on each deployment.
      this.page.getByText(/Built \d{4}-\d{2}-\d{2}/),
    ];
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
