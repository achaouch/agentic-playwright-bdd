# ADR-001 — playwright-bdd rather than Cucumber.js

- **Status:** Accepted (2026-12-19)

## Context

Scenarios must be written in Gherkin, readable by non-developers, while keeping
Playwright's runner features: parallelism, fixtures, projects (browsers), retries, traces,
sharding, HTML/blob reports, UI mode and the Playwright Test Agents.

## Options

1. **Cucumber.js + Playwright library** — the classic setup. Cucumber owns the run: no
   Playwright fixtures (a hand-written `World`), browser lifecycle and parallelism to
   manage, no projects, no native traces/retries/sharding/blob merge, agents not usable.
2. **playwright-bdd** — compiles `.feature` files into Playwright test files (`bddgen`); the
   Playwright runner executes them.

## Decision

playwright-bdd. Steps receive typed Playwright fixtures (`({ homePage, api, ctx }) => …`),
so dependency injection, per-test isolation and worker-scoped resources come from
Playwright. Projects, tags (`--grep`), retries, traces, sharding and reporters work
unchanged.

## Consequences

- `bddgen` must run before `playwright test` (scripts do it; CI runs it in the quality job
  with `missingSteps: 'fail-on-gen'`, so an unimplemented step fails fast).
- Generated specs live in `.features-gen/` (git-ignored, never edited — also a rule of the
  Healer agent).
- Typed parameter types (`{role}`, `{rejection}`, …) replace regex captures, and a typo in a
  feature fails at generation time.
