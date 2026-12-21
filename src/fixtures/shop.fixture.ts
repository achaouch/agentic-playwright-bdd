import { CatalogLookup } from '@api/CatalogLookup';
import { authTest } from './auth.fixture';
import { CartSeeder } from './shop/CartSeeder';
import { ManagedProducts } from './shop/ManagedProducts';

export interface ShopFixtures {
  /** Catalog queries answered by the API: the oracle of catalog scenarios. */
  catalog: CatalogLookup;
  /** Builds carts through the API and hands them to the browser (hybrid scenarios). */
  cartSeeder: CartSeeder;
  /** Products published on the demo for this scenario, deleted when it ends. */
  managedProducts: ManagedProducts;
}

export const shopTest = authTest.extend<ShopFixtures>({
  catalog: async ({ api }, use) => {
    await use(new CatalogLookup(api));
  },
  cartSeeder: async ({ api, context }, use) => {
    await use(new CartSeeder(api, context));
  },
  managedProducts: async ({ api, sharedSessions }, use) => {
    const products = new ManagedProducts(api.as(await sharedSessions.tokenFor('admin')));
    await use(products);
    await products.deleteAll();
  },
});
