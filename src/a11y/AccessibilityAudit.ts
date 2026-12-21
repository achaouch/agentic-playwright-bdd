import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import {
  IMPACTS,
  classifyFindings,
  type ClassifiedFindings,
  type Finding,
  type Impact,
  type KnownViolation,
} from './findings';
import { KNOWN_A11Y_VIOLATIONS } from './knownViolations';

/** WCAG 2.1 levels A and AA: the usual legal and contractual target. */
export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] as const;

export interface AuditReport extends ClassifiedFindings {
  readonly url: string;
  /** Every finding, as returned by axe, for the attached report. */
  readonly findings: readonly Finding[];
}

const toImpact = (impact: string | null | undefined): Impact =>
  IMPACTS.find((level) => level === impact) ?? 'minor';

/**
 * Automated accessibility audit of the current page with axe-core.
 * Returns findings only: the scenario decides what fails.
 */
export class AccessibilityAudit {
  constructor(
    private readonly page: Page,
    private readonly knownViolations: readonly KnownViolation[] = KNOWN_A11Y_VIOLATIONS,
  ) {}

  /** Audits the page as currently rendered against WCAG 2.1 A/AA. */
  async run(): Promise<AuditReport> {
    const results = await new AxeBuilder({ page: this.page }).withTags([...WCAG_TAGS]).analyze();
    const findings = results.violations.flatMap((violation) =>
      violation.nodes.map((node): Finding => ({
        rule: violation.id,
        impact: toImpact(node.impact ?? violation.impact),
        target: node.target.map(String).join(' '),
        help: violation.help,
        helpUrl: violation.helpUrl,
      })),
    );
    return {
      url: results.url,
      findings,
      ...classifyFindings(findings, this.knownViolations),
    };
  }
}
