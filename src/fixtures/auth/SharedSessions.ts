import { config, type UserRole } from '@config/env';
import type { ToolshopApi } from '@api/ToolshopApi';
import { isJwtFresh } from '@utils/jwt';
import { authFile, loadStorageState, tokenOf } from './authState';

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
    const { access_token: token } = await (
      await this.api.users.login(config.credentials(role))
    ).data(200);
    this.tokens.set(role, token);
    return token;
  }

  private async tokenFromSetup(role: UserRole): Promise<string | undefined> {
    const state = await loadStorageState(authFile(role));
    return state === undefined ? undefined : tokenOf(state);
  }
}
