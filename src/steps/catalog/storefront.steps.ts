import { expect } from '@playwright/test';
import { Given, Then } from '@fixtures/index';

Given('the shopper/customer is on the storefront', async ({ homePage }) => {
  await homePage.open();
});

Then('the product catalog is displayed with names and prices', async ({ homePage }) => {
  await expect(homePage.products).not.toHaveCount(0);
  for (const card of await homePage.productCards()) {
    expect(await card.name()).not.toBe('');
    expect(await card.price()).toBeGreaterThan(0);
  }
});

Then('the shopper is offered to sign in', async ({ homePage }) => {
  await homePage.header.expand();
  await expect(homePage.header.signIn).toBeVisible();
  await expect(homePage.header.userMenu).toBeHidden();
});
