import { Given, When } from '@fixtures/index';

Given('the customer is on their account page', async ({ accountPage }) => {
  await accountPage.open();
});

When('the customer opens their account page', async ({ accountPage }) => {
  await accountPage.open();
});

When('they sign out', async ({ header }) => {
  await header.signOut();
});

When('they try to open their account page', async ({ accountPage }) => {
  await accountPage.visit();
});
