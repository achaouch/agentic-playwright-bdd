import { expect } from '@playwright/test';
import { TokenSchema } from '@api/schemas';
import { Given, Then, When } from '@fixtures/index';

Given('a customer has registered through the API', ({ registeredCustomer, ctx }) => {
  ctx.set('customer', registeredCustomer);
});

When('the customer authenticates through the API', async ({ api, ctx }) => {
  const { email, password } = ctx.get('customer');
  ctx.set('lastResponse', await api.users.login({ email, password }));
});

Then('an access token is issued for that customer', async ({ api, ctx }) => {
  const response = ctx.get('lastResponse');
  expect(response.status).toBe(200);
  const { access_token: token } = await response.parse(TokenSchema);

  const profile = await (await api.as(token).users.me()).data(200);
  expect(profile.email).toBe(ctx.get('customer').email);
});
