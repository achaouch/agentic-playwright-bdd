import { expect } from '@playwright/test';
import { visualProduct } from '@data/static/visual';
import { Given, Then } from '@fixtures/index';
import type { VisualPage } from '../parameterTypes';

Given('the visitor is on the contact page', async ({ contactPage }) => {
  await contactPage.open();
});

Given(
  'the shopper views a product published with a fixed presentation',
  async ({ managedProducts, productPage }) => {
    const product = await managedProducts.publish(visualProduct());
    await productPage.openProduct(product.id);
  },
);

Then(
  'the {visualPage} looks as approved',
  async ({ homePage, productPage, contactPage }, visualPage: VisualPage) => {
    const shown = {
      storefront: homePage,
      'product page': productPage,
      'contact page': contactPage,
    };
    const { page, fullPage, mask } = await shown[visualPage].visualSnapshot();
    await expect(page).toHaveScreenshot(`${visualPage.replaceAll(' ', '-')}.png`, {
      fullPage,
      mask,
    });
  },
);
