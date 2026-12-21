---
name: triage-ci-failure
description: Diagnose a failing CI run or local test failure of this repo and classify it (test defect, product defect, environment constraint) before changing anything. Use when CI is red, a scenario fails or is flaky, or the user shares a Playwright report or trace.
---

# Triage a failure

Goal: name the root cause with evidence, then route it. Never "fix" by retrying, waiting
longer or skipping.

1. **Collect evidence**
   - CI: job annotations (`gh run view <id> --log-failed`, or the GitHub API
     `/repos/<owner>/<repo>/check-runs/<job>/annotations`), then the `playwright-report`
     artifact: error, screenshot, `error-context.md` (page snapshot), trace, and
     `failed-api-calls.json` (attached by the diagnostics fixture when API calls failed).
   - Locally: `npx bddgen && npx playwright test -g "<title>" --retries=0 --trace=on`.
2. **Check the usual environment causes first**
   - Many unrelated failures at once, ids changed → demo database reset: re-run.
   - "Performing security verification" page → Cloudflare on `/auth/*` (KI-004).
   - HTTP 423 / `SharedAccountLockedError` → shared account locked by a third party (KI-014).
3. **Reproduce**: same project, `--repeat-each=5`. Deterministic or flaky?
4. **Classify and route**
   - _Test defect_ (locator drift, missing wait, wrong oracle, shared data): fix the Page
     Object / step / fixture at the root; the Playwright Healer agent can help, under its
     project rules. Re-run with `--repeat-each=3`.
   - _Product defect_ (the app behaves wrongly): do not touch the assertion; use the
     `known-issue` skill.
   - _Environment constraint_: declare it in `src/config/constraints.ts` with a visible
     reason and a known issue; never a silent skip.
5. **Report**: cause, evidence, decision, files changed, command that now passes.
