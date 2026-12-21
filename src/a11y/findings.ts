/** Impact levels reported by axe-core, from least to most severe. */
export const IMPACTS = ['minor', 'moderate', 'serious', 'critical'] as const;
export type Impact = (typeof IMPACTS)[number];

/** One element breaking one accessibility rule. */
export interface Finding {
  /** axe rule id, e.g. `button-name`. */
  readonly rule: string;
  readonly impact: Impact;
  /** CSS path of the offending element, as reported by axe. */
  readonly target: string;
  /** Human description of the rule. */
  readonly help: string;
  readonly helpUrl: string;
}

/** A violation already reported and tracked, tolerated until its issue is fixed. */
export interface KnownViolation {
  readonly rule: string;
  /** Matches the `target` of the offending element(s). */
  readonly target: RegExp;
  /** Known issue id, e.g. `KI-011`. */
  readonly issue: string;
  /** Tracking link (GitHub issue or docs/KNOWN_ISSUES.md anchor). */
  readonly link: string;
}

export interface KnownFinding extends Finding {
  readonly knownAs: KnownViolation;
}

/** Findings of an audit, sorted by what the scenario must do with them. */
export interface ClassifiedFindings {
  /** New serious or critical findings: they fail the scenario. */
  readonly blocking: readonly Finding[];
  /** Findings matching a tracked known violation: reported, not failing. */
  readonly known: readonly KnownFinding[];
  /** New minor or moderate findings: reported for triage, not failing. */
  readonly advisory: readonly Finding[];
}

/** Lowest impact that fails a scenario. */
export const BLOCKING_IMPACT: Impact = 'serious';

const isBlocking = (impact: Impact): boolean =>
  IMPACTS.indexOf(impact) >= IMPACTS.indexOf(BLOCKING_IMPACT);

/** Sorts audit findings into blocking, known and advisory ones. */
export function classifyFindings(
  findings: readonly Finding[],
  knownViolations: readonly KnownViolation[],
): ClassifiedFindings {
  const blocking: Finding[] = [];
  const known: KnownFinding[] = [];
  const advisory: Finding[] = [];
  for (const finding of findings) {
    const knownAs = knownViolations.find(
      (violation) => violation.rule === finding.rule && violation.target.test(finding.target),
    );
    if (knownAs !== undefined) known.push({ ...finding, knownAs });
    else if (isBlocking(finding.impact)) blocking.push(finding);
    else advisory.push(finding);
  }
  return { blocking, known, advisory };
}

/** One line per finding, for assertion messages and reports. */
export function describeFinding(finding: Finding): string {
  return `[${finding.impact}] ${finding.rule} on ${finding.target} — ${finding.help} (${finding.helpUrl})`;
}
