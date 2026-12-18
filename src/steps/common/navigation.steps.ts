import { expect } from '@playwright/test';
import { Then } from '@fixtures/index';
import type { Area } from '../parameterTypes';
import { currentActor } from './actor';

Then('the header greets them by name', async ({ header, session, ctx }) => {
  await header.expand();
  await expect(header.userMenu).toHaveText(currentActor(session, ctx).fullName);
});

Then('they land on their {area}', async ({ accountPage, adminDashboardPage }, area: Area) => {
  const landing = area === 'admin dashboard' ? adminDashboardPage : accountPage;
  await expect(landing.heading).toBeVisible();
  expect(landing.isCurrent()).toBe(true);
});

Then('they are asked to sign in', async ({ loginPage, header }) => {
  await expect(loginPage.form).toBeVisible();
  expect(loginPage.isCurrent()).toBe(true);
  await header.expand();
  await expect(header.signIn).toBeVisible();
});
