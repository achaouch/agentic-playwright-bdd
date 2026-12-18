import { test as base } from 'playwright-bdd';
import { HomePage } from '@pages/HomePage';

/** Page Objects injected into step definitions, created lazily per scenario. */
export interface PageFixtures {
  homePage: HomePage;
}

export const pagesTest = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
});
