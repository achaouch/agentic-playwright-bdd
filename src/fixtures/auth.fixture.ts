import { config } from '@config/env';
import type { User } from '@api/schemas';
import type { Address } from '@data/factories/address.factory';
import { ToolshopApi } from '@api/ToolshopApi';
import { storageStateFor, type StorageState } from './auth/authState';
import { personaFromTags, type Persona } from './auth/personas';
import { SharedSessions } from './auth/SharedSessions';
import { dataTest, registerNewCustomer } from './data.fixture';

/** The person a scenario acts as, as the UI knows them. */
export interface Actor {
  readonly fullName: string;
  readonly email: string;
  readonly password: string;
}

/** A signed-in browser session prepared without going through the login UI. */
export interface Session {
  readonly persona: Persona;
  readonly actor: Actor;
  readonly token: string;
  readonly storageState: StorageState;
  /** Address saved in the account profile (empty strings for missing parts). */
  readonly savedAddress: Address;
}

const toAddress = ({ address }: User): Address => ({
  street: address.street ?? '',
  house_number: address.house_number ?? '',
  city: address.city ?? '',
  state: address.state ?? '',
  country: address.country ?? '',
  postal_code: address.postal_code ?? '',
});

export interface AuthFixtures {
  /**
   * Session requested by the scenario's persona tag (`@as-new-customer`, `@as-customer`,
   * `@as-admin`), or `undefined` for anonymous scenarios. Applied to the browser context
   * through `storageState`, so the page opens already signed in.
   */
  session: Session | undefined;
}

export interface AuthWorkerFixtures {
  sharedSessions: SharedSessions;
}

export const authTest = dataTest.extend<AuthFixtures, AuthWorkerFixtures>({
  sharedSessions: [
    async ({ playwright }, use) => {
      const request = await playwright.request.newContext({ baseURL: config.apiUrl });
      await use(new SharedSessions(new ToolshopApi(request)));
      await request.dispose();
    },
    { scope: 'worker' },
  ],

  session: async ({ $tags, api, sharedSessions }, use) => {
    const persona = personaFromTags($tags);
    if (persona === undefined) {
      await use(undefined);
      return;
    }

    let token: string;
    let password: string;
    if (persona === 'new-customer') {
      const customer = await registerNewCustomer(api);
      ({ password } = customer);
      ({ access_token: token } = await (await api.users.login(customer)).data(200));
    } else {
      ({ password } = config.credentials(persona));
      token = await sharedSessions.tokenFor(persona);
    }

    const profile = await (await api.as(token).users.me()).data(200);
    await use({
      persona,
      token,
      storageState: storageStateFor(token),
      savedAddress: toAddress(profile),
      actor: {
        fullName: `${profile.first_name} ${profile.last_name}`,
        email: profile.email,
        password,
      },
    });
  },

  storageState: async ({ session, storageState }, use) => {
    await use(session?.storageState ?? storageState);
  },
});
