import { expect } from '@playwright/test';
import { describeFinding } from '@a11y/findings';
import { Then } from '@fixtures/index';

Then(
  'the page has no accessibility violations beyond the known issues',
  async ({ accessibility, $testInfo }) => {
    const report = await accessibility.run();

    await $testInfo.attach('accessibility-report.json', {
      body: JSON.stringify(
        report,
        (_, value: unknown) => (value instanceof RegExp ? value.source : value),
        2,
      ),
      contentType: 'application/json',
    });
    // Known and advisory findings never fail the scenario but stay visible in the report.
    const notes = new Set([
      ...report.known.map(
        (finding) =>
          `${finding.knownAs.issue}: ${finding.rule} on ${finding.target} (${finding.knownAs.link})`,
      ),
      ...report.advisory.map((finding) => `advisory: ${describeFinding(finding)}`),
    ]);
    for (const description of notes) {
      $testInfo.annotations.push({ type: 'accessibility', description });
    }

    expect(
      report.blocking.map(describeFinding),
      `New serious or critical WCAG 2.1 AA violations on ${report.url}`,
    ).toEqual([]);
  },
);
