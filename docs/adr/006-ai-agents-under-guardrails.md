# ADR-006 — AI agents under written guardrails

- **Status:** Accepted (2026-12-21)

## Context

Playwright Test Agents (planner, generator, healer) and Claude Code speed up exploration
and maintenance, but their generic instructions target plain Playwright tests, and the
healer is told to make tests pass "by the most reasonable means", including `test.fixme()`.

## Decision

- Project conventions are written for the AI in `CLAUDE.md`, repeatable procedures in
  project skills (`add-scenario`, `triage-ci-failure`, `known-issue`).
- Each agent definition gets a "Project rules" section: plans go to `specs/` for human
  review, generator output stays a git-ignored draft, the healer never edits generated
  specs, never weakens or skips, and stops when the application is wrong.
- Agent output is reviewed like a pull request; reviews are documented.

## Consequences

- Demonstrated on real runs: a provoked locator drift was healed in the Page Object, a
  real defect (KI-009) was reported instead of "fixed".
- Re-running `init-agents` overwrites the definitions: the overrides must be re-applied.
