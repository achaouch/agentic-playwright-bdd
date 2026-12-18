import { BasePage } from './BasePage';

/** Customer account overview (`/account`), reachable only when signed in. */
export class AccountPage extends BasePage {
  protected readonly path = '/account';

  /**
   * Navigates to the account page without waiting for it to render, since anonymous
   * visitors are redirected to the login page instead.
   */
  async visit(): Promise<void> {
    await this.page.goto(this.path);
  }

  protected override async waitUntilReady(): Promise<void> {
    await this.heading.waitFor();
  }
}
