import { ENVIRONMENTS } from './environments';
import type { TestConfig } from './env';

/**
 * Known limits of an environment that prevent some scenarios from running there.
 *
 * A constraint never hides a scenario silently: the scenario is reported as skipped, with
 * the reason and a link to its tracking entry, and keeps running wherever it can.
 */
export interface EnvironmentConstraint {
  /** Scenarios carrying this tag are affected. */
  readonly tag: string;
  /** Why the scenario cannot run, shown in the report. */
  readonly reason: string;
  /** Whether the constraint applies to the current run. */
  appliesTo(config: TestConfig): boolean;
}

const HOSTED_DEMO_HOST = new URL(ENVIRONMENTS.prod.baseUrl).hostname;
const KI_004 =
  'See docs/KNOWN_ISSUES.md#ki-004 (https://github.com/achaouch/agentic-playwright-bdd/issues/4)';
const onCIAgainstHostedDemo = (config: TestConfig): boolean =>
  config.isCI && new URL(config.baseUrl).hostname === HOSTED_DEMO_HOST;

export const ENVIRONMENT_CONSTRAINTS: readonly EnvironmentConstraint[] = [
  {
    tag: '@auth-form',
    reason:
      'Hosted demo protects /auth/* with a Cloudflare Turnstile challenge for automated ' +
      'browsers on CI runners; not bypassed by design. Runs locally and against a ' +
      `self-hosted Toolshop. ${KI_004}`,
    appliesTo: onCIAgainstHostedDemo,
  },
  {
    tag: '@browsing-journey',
    reason:
      'Hosted demo answers /checkout with a Cloudflare challenge on CI runners once the ' +
      'browser has walked through several storefront pages; not bypassed by design. Runs ' +
      `locally and against a self-hosted Toolshop. ${KI_004}`,
    appliesTo: onCIAgainstHostedDemo,
  },
  {
    tag: '@visual',
    reason:
      'Visual baselines are Linux renders (fonts and anti-aliasing differ per OS): compared ' +
      'on Linux only, i.e. on CI. To refresh them, run the "Update visual baselines" ' +
      'workflow. See docs/TEST_STRATEGY.md#visual-regression',
    appliesTo: (config) => config.platform !== 'linux',
  },
];

/** The constraint preventing a scenario with these tags from running, if any. */
export function blockingConstraint(
  tags: readonly string[],
  config: TestConfig,
  constraints: readonly EnvironmentConstraint[] = ENVIRONMENT_CONSTRAINTS,
): EnvironmentConstraint | undefined {
  return constraints.find(
    (constraint) => tags.includes(constraint.tag) && constraint.appliesTo(config),
  );
}
