import { expect, test } from '@playwright/test';
import { storageStateFor, tokenOf } from '@fixtures/auth/authState';
import { personaFromTags } from '@fixtures/auth/personas';
import { isJwtFresh, jwtExpiry } from '@utils/jwt';

const jwtWithExp = (exp: number): string =>
  ['header', Buffer.from(JSON.stringify({ exp })).toString('base64url'), 'signature'].join('.');

test.describe('auth: JWT helpers', () => {
  test('reads the expiry claim', () => {
    expect(jwtExpiry(jwtWithExp(1_800_000_000))).toBe(1_800_000_000);
  });

  test('tells whether a token outlives the safety margin', () => {
    const now = 1_000_000 * 1000;
    expect(isJwtFresh(jwtWithExp(1_000_300), 90, now)).toBe(true);
    expect(isJwtFresh(jwtWithExp(1_000_060), 90, now)).toBe(false);
  });

  test('rejects malformed tokens', () => {
    expect(() => jwtExpiry('not-a-jwt')).toThrow(/Malformed JWT/);
    expect(() => jwtExpiry(`h.${Buffer.from('{"sub":"x"}').toString('base64url')}.s`)).toThrow(
      /exp/,
    );
  });
});

test.describe('auth: storage state', () => {
  test('stores the token in the localStorage of the app origin', () => {
    const state = storageStateFor('jwt-token', 'https://shop.test/some/path');
    expect(state.origins).toEqual([
      { origin: 'https://shop.test', localStorage: [{ name: 'auth-token', value: 'jwt-token' }] },
    ]);
    expect(tokenOf(state)).toBe('jwt-token');
  });
});

test.describe('auth: personas', () => {
  test('maps persona tags to personas', () => {
    expect(personaFromTags(['@auth', '@as-new-customer'])).toBe('new-customer');
    expect(personaFromTags(['@as-admin'])).toBe('admin');
    expect(personaFromTags(['@smoke'])).toBeUndefined();
  });

  test('refuses ambiguous scenarios', () => {
    expect(() => personaFromTags(['@as-customer', '@as-admin'])).toThrow(/one persona/);
  });
});
