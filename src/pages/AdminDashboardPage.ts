import { BasePage } from './BasePage';

/** Back-office landing page of administrators (`/admin/dashboard`). */
export class AdminDashboardPage extends BasePage {
  protected readonly path = '/admin/dashboard';

  protected override async waitUntilReady(): Promise<void> {
    await this.heading.waitFor();
  }
}
