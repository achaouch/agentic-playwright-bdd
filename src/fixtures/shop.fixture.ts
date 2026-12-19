import { CatalogLookup } from '@api/CatalogLookup';
import { authTest } from './auth.fixture';
import { CartSeeder } from './shop/CartSeeder';

export interface ShopFixtures {
  /** Catalog queries answered by the API: the oracle of catalog scenarios. */
  catalog: CatalogLookup;
  /** Builds carts through the API and hands them to the browser (hybrid scenarios). */
  cartSeeder: CartSeeder;
}

export const shopTest = authTest.extend<ShopFixtures>({
  catalog: async ({ api }, use) => {
    await use(new CatalogLookup(api));
  },
  cartSeeder: async ({ api, context }, use) => {
    await use(new CartSeeder(api, context));
  },
});
