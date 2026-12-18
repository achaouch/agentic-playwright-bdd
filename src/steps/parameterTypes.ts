import { defineParameterType } from 'playwright-bdd';
import type { UserRole } from '@config/env';

/**
 * Custom Cucumber expression parameters. A value outside the listed alternatives does not
 * match any step, so a typo in a feature file fails at generation time (`bddgen`).
 */

/** `{role}` — a shared test account documented by the Toolshop. */
defineParameterType({
  name: 'role',
  regexp: /customer2|customer|admin/,
  transformer: (role: string): UserRole => role as UserRole,
});

export const AREAS = ['account overview', 'admin dashboard'] as const;
export type Area = (typeof AREAS)[number];

/** `{area}` — the landing area of a signed-in user. */
defineParameterType({
  name: 'area',
  regexp: new RegExp(AREAS.join('|')),
  transformer: (area: string): Area => area as Area,
});

export const SIGN_IN_ATTEMPTS = [
  'a wrong password',
  'an unknown email',
  'a malformed email',
  'an empty password',
] as const;
export type SignInAttempt = (typeof SIGN_IN_ATTEMPTS)[number];

/** `{signInAttempt}` — a way of getting credentials wrong. */
defineParameterType({
  name: 'signInAttempt',
  regexp: new RegExp(SIGN_IN_ATTEMPTS.join('|')),
  transformer: (attempt: string): SignInAttempt => attempt as SignInAttempt,
});
