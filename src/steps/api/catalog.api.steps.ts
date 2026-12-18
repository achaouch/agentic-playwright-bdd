import { expect } from '@playwright/test';
import { ProductPageSchema } from '@api/schemas';
import { Then, When } from '@fixtures/index';

When('a client requests the first page of the catalog', async ({ api, ctx }) => {
  ctx.set('lastResponse', await api.products.list({ page: 1 }));
});

Then('the catalog page is returned with products honouring the contract', async ({ ctx }) => {
  const response = ctx.get('lastResponse');
  expect(response.status).toBe(200);
  // parse() fails with a readable zod report if any product breaks the contract.
  const catalogPage = await response.parse(ProductPageSchema);
  expect(catalogPage.current_page).toBe(1);
  expect(catalogPage.data.length).toBeGreaterThan(0);
  expect(catalogPage.data.length).toBeLessThanOrEqual(catalogPage.per_page);
});
