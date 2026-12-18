import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { BrowserContextOptions } from '@playwright/test';
import { config, type UserRole } from '@config/env';

export type StorageState = Exclude<BrowserContextOptions['storageState'], string | undefined>;

/** localStorage key under which the Toolshop SPA keeps its JWT. */
export const AUTH_TOKEN_KEY = 'auth-token';

/** Directory of storage states written by the setup project (git-ignored). */
const AUTH_DIR = path.resolve('.auth');

/** Path of the storage state of a shared test account. */
export function authFile(role: UserRole): string {
  return path.join(AUTH_DIR, `${role}.json`);
}

/**
 * Storage state that makes the SPA consider the browser signed in: the app reads its
 * JWT from localStorage, so no cookie and no UI login are needed.
 */
export function storageStateFor(token: string, origin = config.baseUrl): StorageState {
  return {
    cookies: [],
    origins: [
      { origin: new URL(origin).origin, localStorage: [{ name: AUTH_TOKEN_KEY, value: token }] },
    ],
  };
}

/** Extracts the JWT from a storage state produced by {@link storageStateFor}. */
export function tokenOf(state: StorageState): string | undefined {
  return state.origins
    .flatMap((origin) => origin.localStorage)
    .find((entry) => entry.name === AUTH_TOKEN_KEY)?.value;
}

/** Persists a storage state for later runs of the same session. */
export async function saveStorageState(file: string, state: StorageState): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(state, null, 2));
}

/** Loads a storage state written by the setup project, or `undefined` if absent. */
export async function loadStorageState(file: string): Promise<StorageState | undefined> {
  try {
    return JSON.parse(await readFile(file, 'utf8')) as StorageState;
  } catch {
    return undefined;
  }
}
