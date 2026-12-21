---
name: known-issue
description: Record a defect of the application under test (or an environment limit) the way this repo requires — evidence, docs/KNOWN_ISSUES.md entry, GitHub issue, @fixme or constraint with links. Use when a scenario fails because the app is wrong, when a new bug is found while exploring, or when an issue gets fixed.
---

# Record a known issue

Rule of the repo: a problem is never hidden. It stays visible in the report with its
reason and a link to its GitHub issue.

1. **Prove it**: minimal reproduction (API call or UI steps), expected vs actual, and
   evidence (status codes, payloads, snapshot). Make sure it is not the test or the
   environment (see the `triage-ci-failure` skill).
2. **Document** in `docs/KNOWN_ISSUES.md`: next `KI-xxx` id, a row in the summary table, a
   section starting with `<a id="ki-xxx"></a>`: found (date, how), severity, GitHub issue,
   reproduction, expected, actual, impact on the suite.
3. **GitHub issue**: `gh issue create --title "[KI-xxx] <title>" --body "See docs/KNOWN_ISSUES.md#ki-xxx"`
   (or give the user a prefilled `issues/new?title=…&body=…` link). Put the issue link in the
   doc.
4. **Mark the scenario**, depending on the kind:
   - Product defect: `@fixme` on the scenario, with a comment above it:
     `# KNOWN DEFECT KI-xxx — <one line>` and
     `# Details and evidence: docs/KNOWN_ISSUES.md#ki-xxx — tracked in <issue URL>`.
     Run it once without the tag: it must fail for the documented reason (and only that).
   - Accessibility violation: entry in `src/a11y/knownViolations.ts` (rule + target).
   - Environment limit: constraint in `src/config/constraints.ts` with the reason.
   - Tolerated contract deviation: explicit, commented schema exception in `src/api/schemas`.
5. **When the issue is fixed**: remove the tag / entry / exception, run the scenario on all
   projects, set the status in the summary table to Fixed and close the GitHub issue.
