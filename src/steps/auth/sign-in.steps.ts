import { expect } from '@playwright/test';
import { config, type UserRole } from '@config/env';
import { Given, Then, When } from '@fixtures/index';
import { uniqueSuffix } from '@utils/unique';
import type { Actor } from '@fixtures/index';
import type { SignInAttempt } from '../parameterTypes';
import { currentActor } from '../common/actor';

/** How each kind of failed attempt derives credentials from a valid account. */
const ATTEMPTS: Record<SignInAttempt, (actor: Actor) => { email: string; password: string }> = {
  'a wrong password': ({ email, password }) => ({ email, password: `${password}-wrong` }),
  'an unknown email': ({ password }) => ({
    email: `unknown.${uniqueSuffix()}@example.com`,
    password,
  }),
  'a malformed email': ({ password }) => ({ email: 'not-an-email', password }),
  'an empty password': ({ email }) => ({ email, password: '' }),
};

Given('the {role} account exists', async ({ api, ctx }, role: UserRole) => {
  const credentials = config.credentials(role);
  const { access_token: token } = await (await api.users.login(credentials)).data(200);
  const profile = await (await api.as(token).users.me()).data(200);
  ctx.set('actor', { ...credentials, fullName: `${profile.first_name} ${profile.last_name}` });
});

Given('a customer has an account', ({ registeredCustomer, ctx }) => {
  ctx.set('actor', {
    email: registeredCustomer.email,
    password: registeredCustomer.password,
    fullName: `${registeredCustomer.first_name} ${registeredCustomer.last_name}`,
  });
});

Given('the visitor is on the sign-in page', async ({ loginPage }) => {
  await loginPage.open();
});

When('they sign in with their credentials', async ({ loginPage, session, ctx }) => {
  const { email, password } = currentActor(session, ctx);
  await loginPage.signIn(email, password);
});

When(
  'they try to sign in with {signInAttempt}',
  async ({ loginPage, session, ctx }, attempt: SignInAttempt) => {
    const { email, password } = ATTEMPTS[attempt](currentActor(session, ctx));
    await loginPage.signIn(email, password);
  },
);

Then('sign-in is refused with the message {string}', async ({ loginPage }, message: string) => {
  await expect(loginPage.errors.filter({ hasText: message })).toBeVisible();
});

Then('they remain signed out', async ({ loginPage, header }) => {
  expect(loginPage.isCurrent()).toBe(true);
  await header.expand();
  await expect(header.signIn).toBeVisible();
  await expect(header.userMenu).toBeHidden();
});
