import { expect } from '@playwright/test';
import { Given, Then, When } from '@fixtures/index';
import { aCustomer } from '@data/builders/CustomerBuilder';
import type { CustomerData } from '@data/factories/user.factory';
import type { ScenarioContext } from '@fixtures/index';

function rememberRegistration(ctx: ScenarioContext, customer: CustomerData): void {
  ctx.set('customer', customer);
  ctx.set('actor', {
    email: customer.email,
    password: customer.password,
    fullName: `${customer.first_name} ${customer.last_name}`,
  });
}

Given('a visitor is on the registration page', async ({ registerPage }) => {
  await registerPage.open();
});

When('they register with valid personal details', async ({ registerPage, ctx }) => {
  const customer = aCustomer().build();
  await registerPage.register(customer);
  rememberRegistration(ctx, customer);
});

When("the visitor registers with that customer's email address", async ({ registerPage, ctx }) => {
  const customer = aCustomer().withEmail(ctx.get('actor').email).build();
  await registerPage.register(customer);
});

Then(
  'registration is refused with the message {string}',
  async ({ registerPage }, message: string) => {
    await expect(registerPage.errors.filter({ hasText: message })).toBeVisible();
    expect(registerPage.isCurrent()).toBe(true);
  },
);

Then('their stored address matches the one they entered', async ({ api, ctx }) => {
  const customer = ctx.get('customer');
  const { access_token: token } = await (await api.users.login(customer)).data(200);
  const profile = await (await api.as(token).users.me()).data(200);
  expect(profile.address).toEqual(customer.address);
});
