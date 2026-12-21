import { expect } from '@playwright/test';
import { Given, Then } from '@fixtures/index';
import type { VisualPage } from '../parameterTypes';

Given('the visitor is on the contact page', async ({ contactPage }) => {
  await contactPage.open();
});

Then(
  'the {visualPage} looks as approved',
  async ({ homePage, contactPage }, visualPage: VisualPage) => {
    const shown = { storefront: homePage, 'contact page': contactPage };
    const { page, fullPage, mask } = shown[visualPage].visualSnapshot();
    await expect(page).toHaveScreenshot(`${visualPage.replaceAll(' ', '-')}.png`, {
      fullPage,
      mask,
    });
  },
);
