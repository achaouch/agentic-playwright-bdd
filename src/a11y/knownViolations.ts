import type { KnownViolation } from './findings';

const KNOWN_ISSUES = 'docs/KNOWN_ISSUES.md';

/**
 * Accessibility violations already reported, each tied to its known issue. They are listed
 * in the report of every scenario meeting them, never silently ignored; remove an entry as
 * soon as its issue is fixed so that a regression fails again.
 */
export const KNOWN_A11Y_VIOLATIONS: readonly KnownViolation[] = [
  {
    rule: 'label-content-name-mismatch',
    target: /^(#language|a\[data-test="nav-cart"\])$/,
    issue: 'KI-011',
    link: `${KNOWN_ISSUES}#ki-011 (https://github.com/achaouch/agentic-playwright-bdd/issues/10)`,
  },
  {
    rule: 'list',
    target: /^\.checkbox(:nth-child\(\d+\))? > ul$/,
    issue: 'KI-012',
    link: `${KNOWN_ISSUES}#ki-012 (https://github.com/achaouch/agentic-playwright-bdd/issues/11)`,
  },
  {
    rule: 'button-name',
    target: /^\.btn-outline-secondary$/,
    issue: 'KI-013',
    link: `${KNOWN_ISSUES}#ki-013 (https://github.com/achaouch/agentic-playwright-bdd/issues/12)`,
  },
];
