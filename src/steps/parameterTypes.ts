import { defineParameterType } from 'playwright-bdd';
import type { UserRole } from '@config/env';
import {
  PAYMENT_METHOD_LABELS,
  SORT_OPTIONS,
  type PaymentMethod,
  type SortLabel,
} from '@data/static/catalog';
import type { SortDirection } from '@utils/collections';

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

/** `{paymentMethod}` — a payment method offered at checkout, by its visible label. */
defineParameterType({
  name: 'paymentMethod',
  regexp: new RegExp(PAYMENT_METHOD_LABELS.join('|')),
  transformer: (method: string): PaymentMethod => method as PaymentMethod,
});

/** `{direction}` — `ascending` / `descending`. */
defineParameterType({
  name: 'direction',
  regexp: /ascending|descending/,
  transformer: (direction: string): SortDirection => (direction === 'ascending' ? 'asc' : 'desc'),
});

export type SortField = 'name' | 'price';

/** `{sortField}` — what the catalog is sorted by. */
defineParameterType({
  name: 'sortField',
  regexp: /name|price/,
  transformer: (field: string): SortField => field as SortField,
});

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** `{sortOption}` — a label of the catalog sort dropdown, e.g. `Price (Low - High)`. */
defineParameterType({
  name: 'sortOption',
  regexp: new RegExp(Object.keys(SORT_OPTIONS).map(escapeRegExp).join('|')),
  transformer: (option: string): SortLabel => option as SortLabel,
});
