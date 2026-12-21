import { expect } from '@playwright/test';
import type { z } from 'zod';
import type { ApiResponse } from '@api/ApiResponse';
import { TokenSchema } from '@api/schemas';
import { buildCustomer, buildPassword } from '@data/factories/user.factory';
import { Given, Then, When } from '@fixtures/index';
import { withForgedSignature } from '@utils/jwt';
import type { InvalidToken, ProtectedResource } from '../parameterTypes';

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

When(
  'an anonymous client requests {protectedResource}',
  async ({ api, ctx }, resource: ProtectedResource) => {
    const requests = {
      'the profile': () => api.users.me(),
      'the invoices': () => api.invoices.list(),
      'the users': () => api.users.list(),
    } satisfies Record<ProtectedResource, () => Promise<ApiResponse<z.ZodType>>>;
    ctx.set('lastResponse', await requests[resource]());
  },
);

When(
  'the customer requests their profile with a {invalidToken} token',
  async ({ api, ctx }, kind: InvalidToken) => {
    const { email, password } = ctx.get('customer');
    const { access_token: token } = await (await api.users.login({ email, password })).data(200);
    let unusable: string;
    switch (kind) {
      case 'malformed':
        unusable = 'not-a-jwt';
        break;
      case 'tampered':
        unusable = withForgedSignature(token);
        break;
      case 'revoked':
        await (await api.as(token).users.logout()).data(200);
        unusable = token;
        break;
    }
    ctx.set('lastResponse', await api.as(unusable).users.me());
  },
);

When('the customer authenticates through the API with a wrong password', async ({ api, ctx }) => {
  const { email } = ctx.get('customer');
  ctx.set('lastResponse', await api.users.login({ email, password: buildPassword() }));
});

When('another customer registers through the API with the same email', async ({ api, ctx }) => {
  const another = buildCustomer({ email: ctx.get('customer').email });
  ctx.set('lastResponse', await api.users.register(another));
});

When('a visitor registers through the API without any details', async ({ api, ctx }) => {
  ctx.set('lastResponse', await api.users.register({}));
});
