import { expect } from '@playwright/test';
import { CategoryTreeSchema, ProductPageSchema } from '@api/schemas';
import { TOP_LEVEL_CATEGORIES } from '@data/static/catalog';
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

When('a client requests the category tree', async ({ api, ctx }) => {
  ctx.set('lastResponse', await api.catalog.categoryTree());
});

Then(
  'every top-level category of the shop is returned with its sub-categories',
  async ({ ctx }) => {
    const response = ctx.get('lastResponse');
    expect(response.status, `${response.request} answer`).toBe(200);
    // The schema is recursive: every node at any depth must honour the category contract.
    const tree = await response.parse(CategoryTreeSchema);
    expect(tree.every((category) => category.parent_id === null)).toBe(true);
    expect(tree.map((category) => category.name)).toEqual(
      expect.arrayContaining([...TOP_LEVEL_CATEGORIES]),
    );
  },
);
