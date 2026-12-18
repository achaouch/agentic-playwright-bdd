import { expect } from '@playwright/test';
import { Given, Then } from '@fixtures/index';

Given('the shopper opens the storefront', async ({ homePage }) => {
  await homePage.open();
});

Then('the product catalog is displayed', async ({ homePage }) => {
  await expect(homePage.products).not.toHaveCount(0);
});
