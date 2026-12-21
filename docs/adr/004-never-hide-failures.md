# ADR-004 — Never hide a failure

- **Status:** Accepted (2026-12-19)

## Context

A suite that is "green" because failing tests were retried, weakened or disabled gives
false confidence. The demo application has real defects, and its environment has limits
(Cloudflare challenge on CI, lockable public accounts, periodic resets).

## Decision

Every failure ends in one of these visible states:

| Cause                        | Treatment                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Test defect                  | Fixed at the root (Page Object, step, fixture); proven with `--repeat-each`                                                         |
| Product defect               | `@fixme` + comment linking `KNOWN_ISSUES.md#ki-xxx` and a GitHub issue; first run without the tag to prove it fails for that reason |
| Environment limit            | Declared constraint (`src/config/constraints.ts`): skipped **visibly**, with the reason, only where it applies                      |
| Known accessibility issue    | Entry in `src/a11y/knownViolations.ts`: listed in the report, any _new_ violation still fails                                       |
| Tolerated contract deviation | Explicit, commented schema exception; any other deviation still fails                                                               |

No blind retries (CI retries only to detect flakiness, reported as such), no
`waitForTimeout`, no silent `skip`.

## Consequences

- The suite documents the product: 16 known issues so far, including a critical
  authorization flaw (KI-005).
- CI can be red for an external reason (e.g. KI-014); the message says so explicitly.
- AI agents follow the same rule: the generated Healer instruction to mark stubborn tests
  `test.fixme()` was overridden (see `AI_AGENTS_WORKFLOW.md`).
