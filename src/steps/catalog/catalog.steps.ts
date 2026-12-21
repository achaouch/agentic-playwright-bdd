import { expect } from '@playwright/test';
import type { SortLabel } from '@data/static/catalog';
import { Then, When } from '@fixtures/index';
import { isSortedNumbers, isSortedStrings, type SortDirection } from '@utils/collections';
import type { SortField } from '../parameterTypes';

/*
 * Expected product lists come from the API (the `catalog` oracle), never from hard-coded
 * data: the public demo catalog is shared and changes between runs.
 */

When('they search the catalog for {string}', async ({ homePage }, text: string) => {
  await homePage.searchFor(text);
});

Then('the products matching {string} are listed', async ({ homePage, catalog }, text: string) => {
  const expected = await catalog.searchNames(text);
  expect(expected.length).toBeGreaterThan(0);
  await expect(homePage.productNameLabels).toHaveText(expected);
});

Then('every listed product name contains {string}', async ({ homePage }, text: string) => {
  for (const name of await homePage.productNames()) {
    expect(name.toLowerCase()).toContain(text.toLowerCase());
  }
});

Then('the shopper is told that no products match', async ({ homePage }) => {
  await expect(homePage.noResults).toBeVisible();
  await expect(homePage.products).toHaveCount(0);
});

When('they filter the catalog by the {string} category', async ({ homePage }, category: string) => {
  await homePage.filterByCategory(category);
});

When('they filter the catalog by the {string} brand', async ({ homePage }, brand: string) => {
  await homePage.filterByBrand(brand);
});

Then(
  'only products of the {string} category are listed',
  async ({ homePage, catalog }, category: string) => {
    const expected = await catalog.storefrontNames({
      byCategory: await catalog.categoryId(category),
    });
    expect(expected.length).toBeGreaterThan(0);
    await expect(homePage.productNameLabels).toHaveText(expected);
  },
);

Then(
  'only products of the {string} brand are listed',
  async ({ homePage, catalog }, brand: string) => {
    const expected = await catalog.storefrontNames({ byBrand: await catalog.brandId(brand) });
    expect(expected.length).toBeGreaterThan(0);
    await expect(homePage.productNameLabels).toHaveText(expected);
  },
);

Then(
  'only {string} products of the {string} brand are listed',
  async ({ homePage, catalog }, category: string, brand: string) => {
    const expected = await catalog.storefrontNames({
      byCategory: await catalog.categoryId(category),
      byBrand: await catalog.brandId(brand),
    });
    expect(expected.length).toBeGreaterThan(0);
    await expect(homePage.productNameLabels).toHaveText(expected);
  },
);

When('they sort the catalog by {sortOption}', async ({ homePage }, option: SortLabel) => {
  await homePage.sortBy(option);
});

Then(
  'the products are listed by {sortField} in {direction} order',
  async ({ homePage, catalog }, field: SortField, direction: SortDirection) => {
    // 1. The UI shows exactly what the API returns for this sort...
    await expect(homePage.productNameLabels).toHaveText(
      await catalog.storefrontNames({ sort: `${field},${direction}` }),
    );
    // 2. ...and the displayed values really are in order (independent check of the API).
    const ordered =
      field === 'price'
        ? isSortedNumbers(await homePage.productPrices(), direction)
        : isSortedStrings(await homePage.productNames(), direction);
    expect(ordered, `products displayed by ${field} ${direction}`).toBe(true);
  },
);

When('they go to page {int} of the catalog', async ({ homePage }, pageNumber: number) => {
  await homePage.goToPage(pageNumber);
});

Then('the products of page {int} are listed', async ({ homePage, catalog }, pageNumber: number) => {
  await expect(homePage.productNameLabels).toHaveText(
    await catalog.storefrontNames({ page: pageNumber }),
  );
});

When('they search the catalog for that product', async ({ homePage, ctx }) => {
  await homePage.searchFor(ctx.get('publishedProduct').name);
});

Then('it is the only product listed, at its published price', async ({ homePage, ctx }) => {
  const { name, price } = ctx.get('publishedProduct');
  await expect(homePage.productNameLabels).toHaveText([name]);
  expect(await homePage.productPrices()).toEqual([price]);
});
