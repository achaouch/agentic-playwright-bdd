import { expect } from '@playwright/test';
import {
  AnyValidationErrorSchema,
  AuthErrorSchema,
  MessageErrorSchema,
  ValidationErrorSchema,
} from '@api/schemas';
import { Then } from '@fixtures/index';
import { REJECTIONS, type Rejection } from '../parameterTypes';

/*
 * Outcomes shared by every API feature. They read the response a previous `When` step
 * stored as `lastResponse`, so the request under test and its verdict stay separate.
 */

/** Field names listed in a step, e.g. `"name, price"` → `["name", "price"]`. */
const fieldList = (fields: string): string[] => fields.split(',').map((field) => field.trim());

Then('the request is rejected as {rejection}', async ({ ctx }, rejection: Rejection) => {
  const response = ctx.get('lastResponse');
  expect(response.status, `${response.request} answer`).toBe(REJECTIONS[rejection]);
  // Error bodies carry a message under `message` (most endpoints) or `error` (login).
  await response.parse(MessageErrorSchema.or(AuthErrorSchema));
});

Then(
  'the request is refused with validation errors on {string}',
  async ({ ctx }, fields: string) => {
    const response = ctx.get('lastResponse');
    expect(response.status, `${response.request} answer`).toBe(422);
    const errors = await response.parse(AnyValidationErrorSchema);
    expect(Object.keys(errors).sort()).toEqual(fieldList(fields).sort());
  },
);

Then('the request is rejected as a conflict on {string}', async ({ ctx }, fields: string) => {
  const response = ctx.get('lastResponse');
  expect(response.status, `${response.request} answer`).toBe(409);
  const errors = await response.parse(ValidationErrorSchema);
  expect(Object.keys(errors).sort()).toEqual(fieldList(fields).sort());
});

Then('the request succeeds without content', async ({ ctx }) => {
  const response = ctx.get('lastResponse');
  expect(response.status, `${response.request} answer`).toBe(204);
  expect(await response.body()).toBeNull();
});
