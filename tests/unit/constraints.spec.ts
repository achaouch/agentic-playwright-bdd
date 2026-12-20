import { expect, test } from '@playwright/test';
import { blockingConstraint } from '@config/constraints';
import { loadConfig } from '@config/env';

test.describe('config: environment constraints', () => {
  const hostedOnCI = loadConfig({ CI: 'true' });

  test('blocks @auth-form scenarios on CI against the hosted demo, with a reason', () => {
    const constraint = blockingConstraint(['@auth', '@auth-form'], hostedOnCI);
    expect(constraint?.reason).toMatch(/Cloudflare Turnstile.*KNOWN_ISSUES\.md#ki-004/);
  });

  test('lets other scenarios run on CI against the hosted demo', () => {
    expect(blockingConstraint(['@catalog', '@smoke'], hostedOnCI)).toBeUndefined();
  });

  test('lets @auth-form scenarios run locally', () => {
    expect(blockingConstraint(['@auth-form'], loadConfig({}))).toBeUndefined();
  });

  test('lets @auth-form scenarios run on CI against a self-hosted Toolshop', () => {
    expect(
      blockingConstraint(['@auth-form'], loadConfig({ CI: 'true', TEST_ENV: 'local' })),
    ).toBeUndefined();
  });
});
