import { mergeTests } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { dataTest } from './data.fixture';
import { pagesTest } from './pages.fixture';

/** Single `test` instance exposing every project fixture (pages, API, data, context). */
export const test = mergeTests(dataTest, pagesTest);

export const { Given, When, Then, Before, After } = createBdd(test);

export type { RegisteredCustomer } from './data.fixture';
export { ScenarioContext } from './ScenarioContext';
