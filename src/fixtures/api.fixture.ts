import { test as base } from 'playwright-bdd';
import { config } from '@config/env';
import { ToolshopApi } from '@api/ToolshopApi';

export interface ApiFixtures {
  /** Anonymous Toolshop API facade; call `.as(token)` for authenticated calls. */
  api: ToolshopApi;
}

export const apiTest = base.extend<ApiFixtures>({
  api: async ({ playwright }, use) => {
    // Dedicated context: the API lives on another host than the UI `baseURL`.
    const request = await playwright.request.newContext({ baseURL: config.apiUrl });
    await use(new ToolshopApi(request));
    await request.dispose();
  },
});
