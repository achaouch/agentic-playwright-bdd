import { mergeTests } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { diagnosticsTest } from './diagnostics.fixture';
import { environmentTest } from './environment.fixture';
import { shopTest } from './shop.fixture';
import { pagesTest } from './pages.fixture';

/** Single `test` instance exposing every project fixture (pages, API, data, auth, context). */
export const test = mergeTests(shopTest, pagesTest, diagnosticsTest, environmentTest);

export const { Given, When, Then, Before, After } = createBdd(test);

export type { Actor, Session } from './auth.fixture';
export type { RegisteredCustomer } from './data.fixture';
export { ScenarioContext } from './ScenarioContext';
export type { CartLine } from './shop/CartSeeder';
