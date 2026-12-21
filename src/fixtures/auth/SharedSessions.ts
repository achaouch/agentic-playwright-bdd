import { config, type UserRole } from '@config/env';
import type { ToolshopApi } from '@api/ToolshopApi';
import { isJwtFresh } from '@utils/jwt';
import { authFile, loadStorageState, tokenOf } from './authState';

/** Status the API answers once an account is locked after repeated failed sign-ins. */
export const ACCOUNT_LOCKED_STATUS = 423;

/**
 * Raised when a shared demo account is locked. The accounts are public, so anyone can lock
 * them with three wrong passwords; the suite itself never does (KI-014).
 */
export class SharedAccountLockedError extends Error {
  constructor(readonly role: UserRole) {
    super(
      `The shared "${role}" demo account is locked (HTTP ${String(ACCOUNT_LOCKED_STATUS)}) ` +
        'after failed sign-ins by a third party: scenarios needing it cannot run until the ' +
        'demo is reset. See docs/KNOWN_ISSUES.md#ki-014',
    );
    this.name = 'SharedAccountLockedError';
  }
}

/**
 * Signs a shared account in through the API.
 * @throws SharedAccountLockedError when the account is locked.
 */
export async function signInSharedAccount(api: ToolshopApi, role: UserRole): Promise<string> {
  const response = await api.users.login(config.credentials(role));
  if (response.status === ACCOUNT_LOCKED_STATUS) throw new SharedAccountLockedError(role);
  return (await response.data(200)).access_token;
}

/** Renew tokens that would expire during the scenario (Toolshop JWTs live 5 minutes). */
const MIN_REMAINING_VALIDITY_SECONDS = 90;

/**
 * Per-worker cache of tokens of the shared accounts. Starts from the storage states
 * written by the setup project and transparently re-authenticates through the API
 * once a token gets close to expiry, so long runs never hit an expired session.
 */
export class SharedSessions {
  private readonly tokens = new Map<UserRole, string>();

  constructor(private readonly api: ToolshopApi) {}

  /** A token of the shared account valid for at least the next 90 seconds. */
  async tokenFor(role: UserRole): Promise<string> {
    const cached = this.tokens.get(role) ?? (await this.tokenFromSetup(role));
    if (cached !== undefined && isJwtFresh(cached, MIN_REMAINING_VALIDITY_SECONDS)) {
      return cached;
    }
    const token = await signInSharedAccount(this.api, role);
    this.tokens.set(role, token);
    return token;
  }

  private async tokenFromSetup(role: UserRole): Promise<string | undefined> {
    const state = await loadStorageState(authFile(role));
    return state === undefined ? undefined : tokenOf(state);
  }
}
