import { test as base, createBdd } from 'playwright-bdd';
import { HomePage } from '@pages/HomePage';

/** Page Objects injected into step definitions. Instantiated lazily, per test. */
export interface PageFixtures {
  homePage: HomePage;
}

export const test = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
});

export const { Given, When, Then, Before, After } = createBdd(test);
