import { expect, test } from '@playwright/test';
import { loadConfig } from '@config/env';
import { ENVIRONMENTS } from '@config/environments';

test.describe('config: loadConfig', () => {
  test('defaults to the hosted prod environment', () => {
    const config = loadConfig({});
    expect(config.envName).toBe('prod');
    expect(config.baseUrl).toBe(ENVIRONMENTS.prod.baseUrl);
    expect(config.apiUrl).toBe(ENVIRONMENTS.prod.apiUrl);
    expect(config.isCI).toBe(false);
  });

  test('selects a named environment and honours URL overrides', () => {
    const config = loadConfig({ TEST_ENV: 'local', API_URL: 'http://api.test:9000' });
    expect(config.baseUrl).toBe(ENVIRONMENTS.local.baseUrl);
    expect(config.apiUrl).toBe('http://api.test:9000');
  });

  test('rejects an unknown environment with a readable error', () => {
    expect(() => loadConfig({ TEST_ENV: 'staging' })).toThrow(/TEST_ENV/);
  });

  test('treats empty values from .env as unset', () => {
    const config = loadConfig({ CUSTOMER_EMAIL: '', CUSTOMER_PASSWORD: '' });
    expect(() => config.credentials('customer')).toThrow(/CUSTOMER_EMAIL and CUSTOMER_PASSWORD/);
  });

  test('exposes credentials of a configured role', () => {
    const config = loadConfig({ ADMIN_EMAIL: 'admin@example.com', ADMIN_PASSWORD: 'secret' });
    expect(config.credentials('admin')).toEqual({ email: 'admin@example.com', password: 'secret' });
  });

  test('rejects malformed values', () => {
    expect(() => loadConfig({ CUSTOMER_EMAIL: 'not-an-email' })).toThrow(/CUSTOMER_EMAIL/);
    expect(() => loadConfig({ CI: 'yes' })).toThrow(/CI/);
  });
});
