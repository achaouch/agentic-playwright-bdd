import { test as base } from 'playwright-bdd';
import { blockingConstraint } from '@config/constraints';
import { config } from '@config/env';

export interface EnvironmentFixtures {
  /**
   * Automatic fixture: skips — visibly, with the reason in the report — scenarios that the
   * current environment cannot run (see `src/config/constraints.ts`).
   */
  environmentConstraints: undefined;
}

export const environmentTest = base.extend<EnvironmentFixtures>({
  environmentConstraints: [
    async ({ $tags }, use, testInfo) => {
      const constraint = blockingConstraint($tags, config);
      testInfo.skip(constraint !== undefined, constraint?.reason);
      await use(undefined);
    },
    { auto: true },
  ],
});
