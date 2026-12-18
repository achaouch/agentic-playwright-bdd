import type { ToolshopApi } from '@api/ToolshopApi';
import { buildCustomer, type CustomerData } from '@data/factories/user.factory';
import { apiTest } from './api.fixture';
import { ScenarioContext } from './ScenarioContext';

export interface RegisteredCustomer extends CustomerData {
  readonly id: string;
}

/**
 * Registers a brand-new customer through the API.
 * The public demo exposes no self-service account deletion; its database is reset
 * periodically and emails are unique, so leftover accounts are harmless.
 */
export async function registerNewCustomer(
  api: ToolshopApi,
  customer: CustomerData = buildCustomer(),
): Promise<RegisteredCustomer> {
  const { id } = await (await api.users.register(customer)).data(201);
  return { ...customer, id };
}

export interface DataFixtures {
  /** Per-scenario store shared by the steps of one scenario. */
  ctx: ScenarioContext;
  /**
   * A brand-new customer account, registered through the API for this scenario only.
   * Keeps scenarios independent from shared demo accounts and safe to run in parallel.
   */
  registeredCustomer: RegisteredCustomer;
}

export const dataTest = apiTest.extend<DataFixtures>({
  ctx: async ({}, use) => {
    await use(new ScenarioContext());
  },
  registeredCustomer: async ({ api }, use) => {
    await use(await registerNewCustomer(api));
  },
});
