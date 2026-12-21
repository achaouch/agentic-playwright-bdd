import { test as setup, type APIRequestContext } from '@playwright/test';
import { config, type UserRole } from '@config/env';
import { ToolshopApi } from '@api/ToolshopApi';
import { authFile, saveStorageState, storageStateFor } from '@fixtures/auth/authState';
import { SharedAccountLockedError, signInSharedAccount } from '@fixtures/auth/SharedSessions';

/** Shared, pre-seeded accounts whose sessions are prepared once per run. */
const SHARED_ROLES: readonly UserRole[] = ['customer', 'admin'];

/**
 * Signs the shared account in and saves its storage state.
 * @returns why the session could not be prepared, when the account is locked.
 */
async function prepareSession(
  request: APIRequestContext,
  role: UserRole,
): Promise<string | undefined> {
  try {
    const token = await signInSharedAccount(new ToolshopApi(request), role);
    await saveStorageState(authFile(role), storageStateFor(token));
    return undefined;
  } catch (error) {
    if (error instanceof SharedAccountLockedError) return error.message;
    throw error;
  }
}

for (const role of SHARED_ROLES) {
  setup(`authenticate shared "${role}" account through the API`, async ({ playwright }) => {
    const request = await playwright.request.newContext({ baseURL: config.apiUrl });
    const lockedReason = await prepareSession(request, role);
    await request.dispose();
    // A public account locked by someone else must not block every UI scenario: the setup
    // is reported as skipped with the reason, and only the scenarios using this account
    // fail, each with the same explicit message (KI-014).
    setup.skip(lockedReason !== undefined, lockedReason);
  });
}
