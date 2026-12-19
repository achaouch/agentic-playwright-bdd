import type { Request, Response } from '@playwright/test';
import { test as base } from 'playwright-bdd';
import { config } from '@config/env';

interface FailedCall {
  readonly at: string;
  readonly method: string;
  readonly url: string;
  readonly outcome: string;
}

/**
 * Wraps the built-in `page` fixture to record the browser's failed calls to the Toolshop
 * API (HTTP ≥ 400 or network errors) and attach them to the report of a failed test, so a
 * red build tells "the app misbehaved" apart from "the shared environment was down".
 * Being a `page` override, it costs nothing to API-only scenarios, which never open a page.
 */
export const diagnosticsTest = base.extend({
  page: async ({ page }, use, testInfo) => {
    const apiOrigin = new URL(config.apiUrl).origin;
    const failures: FailedCall[] = [];
    const record = (request: Request, outcome: string): void => {
      failures.push({
        at: new Date().toISOString(),
        method: request.method(),
        url: request.url(),
        outcome,
      });
    };
    const onResponse = (response: Response): void => {
      if (response.url().startsWith(apiOrigin) && response.status() >= 400) {
        record(response.request(), `HTTP ${String(response.status())}`);
      }
    };
    const onRequestFailed = (request: Request): void => {
      if (request.url().startsWith(apiOrigin)) {
        record(request, request.failure()?.errorText ?? 'request failed');
      }
    };

    page.on('response', onResponse);
    page.on('requestfailed', onRequestFailed);
    await use(page);
    page.off('response', onResponse);
    page.off('requestfailed', onRequestFailed);

    if (testInfo.status !== testInfo.expectedStatus && failures.length > 0) {
      await testInfo.attach('failed-api-calls.json', {
        body: JSON.stringify(failures, null, 2),
        contentType: 'application/json',
      });
    }
  },
});
