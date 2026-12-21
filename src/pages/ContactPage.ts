import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Contact form (`/contact`). */
export class ContactPage extends BasePage {
  protected readonly path = '/contact';

  protected override readonly capturesFullPage = true;

  private readonly sendButton: Locator;

  constructor(page: Page) {
    super(page);
    this.sendButton = page.getByTestId('contact-submit');
  }

  protected override async waitUntilReady(): Promise<void> {
    await this.sendButton.waitFor();
  }
}
