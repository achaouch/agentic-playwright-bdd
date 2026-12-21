import { expect, test } from '@playwright/test';
import { classifyFindings, type Finding, type KnownViolation } from '@a11y/findings';
import { KNOWN_A11Y_VIOLATIONS } from '@a11y/knownViolations';

const finding = (rule: string, impact: Finding['impact'], target: string): Finding => ({
  rule,
  impact,
  target,
  help: `${rule} help`,
  helpUrl: `https://dequeuniversity.com/rules/axe/${rule}`,
});

test.describe('a11y: finding classification', () => {
  const known: KnownViolation[] = [
    { rule: 'button-name', target: /^\.toggle$/, issue: 'KI-900', link: 'docs#ki-900' },
  ];

  test('fails on new serious and critical findings only', () => {
    const result = classifyFindings(
      [
        finding('image-alt', 'critical', 'img.logo'),
        finding('color-contrast', 'serious', 'p.price'),
        finding('region', 'moderate', 'div.banner'),
        finding('meta-viewport', 'minor', 'meta'),
      ],
      known,
    );
    expect(result.blocking.map((f) => f.rule)).toEqual(['image-alt', 'color-contrast']);
    expect(result.advisory.map((f) => f.rule)).toEqual(['region', 'meta-viewport']);
    expect(result.known).toEqual([]);
  });

  test('tolerates a known violation only on its rule and element', () => {
    const result = classifyFindings(
      [
        finding('button-name', 'critical', '.toggle'),
        finding('button-name', 'critical', '.another-button'),
        finding('link-name', 'serious', '.toggle'),
      ],
      known,
    );
    expect(result.known.map((f) => `${f.knownAs.issue} ${f.target}`)).toEqual(['KI-900 .toggle']);
    expect(result.blocking.map((f) => `${f.rule} ${f.target}`)).toEqual([
      'button-name .another-button',
      'link-name .toggle',
    ]);
  });

  test('ties every known violation of the suite to a documented issue', () => {
    for (const violation of KNOWN_A11Y_VIOLATIONS) {
      expect(violation.issue).toMatch(/^KI-\d{3}$/);
      expect(violation.link).toContain(`#${violation.issue.toLowerCase()}`);
    }
  });
});
