import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from './BaseComponent';

/** Transient notification (role="alert") shown after user actions. */
export class Toast extends BaseComponent {
  constructor(page: Page) {
    super(page.getByRole('alert'));
  }

  /** Locator of the notification, exposed for web-first assertions. */
  get message(): Locator {
    return this.root;
  }

  /** Text of the visible notification. */
  async text(): Promise<string> {
    return (await this.root.innerText()).trim();
  }
}
