import type { Locator, Page } from '@playwright/test';

/**
 * A reusable UI fragment scoped to a root locator. Every query is made relative to
 * the root, so the same component works wherever it is rendered.
 */
export abstract class BaseComponent {
  protected readonly page: Page;

  constructor(readonly root: Locator) {
    this.page = root.page();
  }

  /** Whether the component is currently rendered and visible. */
  async isVisible(): Promise<boolean> {
    return this.root.isVisible();
  }
}
