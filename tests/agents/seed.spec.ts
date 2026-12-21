import { expect, test } from '@playwright/test';

/**
 * Seed of the Playwright Test Agents: the state every agent session starts from — the
 * storefront of the environment under test (`baseURL`), catalog loaded, signed out.
 * Only part of the `agents` project (enabled by `.mcp.json`), never of the regular suite.
 */
test.describe('Toolshop storefront', () => {
  test('seed', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('product-name')).not.toHaveCount(0);
  });
});
