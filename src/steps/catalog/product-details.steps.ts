import { expect } from '@playwright/test';
import { Given, Then, When } from '@fixtures/index';
import { nonexistentId } from '@utils/unique';

Given('the shopper views a product that is out of stock', async ({ catalog, productPage, ctx }) => {
  const product = await catalog.outOfStockProduct();
  await productPage.openProduct(product.id);
  ctx.set('product', product);
});

When('the shopper opens a product that does not exist', async ({ productPage }) => {
  await productPage.visit(nonexistentId());
});

When('they type {int} as the quantity', async ({ productPage }, quantity: number) => {
  await productPage.typeQuantity(String(quantity));
});

When('they add it to their favourites', async ({ productPage }) => {
  await productPage.addToFavourites();
});

Then('its name, price, category and brand are displayed', async ({ productPage, ctx }) => {
  const product = ctx.get('product');
  expect(await productPage.productName()).toBe(product.name);
  expect(await productPage.unitPrice()).toBe(product.price);
  expect(await productPage.category()).toBe(product.category.name);
  expect(await productPage.brand()).toBe(product.brand.name);
});

Then('the quantity is {int}', async ({ productPage }, quantity: number) => {
  await expect(productPage.quantity).toHaveValue(String(quantity));
});

Then('they are told {string}', async ({ productPage }, message: string) => {
  await expect(productPage.toast.message).toHaveText(message);
});

Then('the product is shown as out of stock', async ({ productPage }) => {
  await expect(productPage.outOfStock).toBeVisible();
});

Then('it cannot be added to the cart', async ({ productPage }) => {
  await expect(productPage.addToCartControl).toBeDisabled();
  await expect(productPage.quantity).toBeDisabled();
});

Then('they are told that the product cannot be found', async ({ productPage }) => {
  await expect(productPage.notFound).toBeVisible();
});
