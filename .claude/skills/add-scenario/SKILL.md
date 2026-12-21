---
name: add-scenario
description: Add or extend a Gherkin scenario in this repo (feature file, step definitions, Page Object methods, tags) and prove it is stable. Use when asked to automate a test case, cover a feature, convert a Planner plan from specs/ into .feature files, or add a step.
---

# Add a scenario

Follow `CLAUDE.md`; this is the order of work that keeps the layers clean.

1. **Understand the behaviour first.** Read the plan (`specs/*.plan.md`) or the request,
   then check the real app/API (a quick API call or browser snapshot). If it behaves
   wrongly, stop and use the `known-issue` skill instead of encoding the bug.
2. **Write the Gherkin** in `features/<area>/`: business language, ≤ 8 steps, `Background`
   for shared context, `Scenario Outline` for data variations. Reuse existing steps
   (`grep -rhoE "^(Given|When|Then)\(\s*'[^']+'" src/steps | sort`). Tags: `@smoke` or
   `@regression`, domain tag, `@critical` / `@e2e` / `@api` / `@a11y` when relevant, a
   persona tag if signed in (`@as-new-customer` by default).
3. **Run `npx bddgen`**: it lists the missing steps.
4. **Page Objects** (`src/pages`, `src/components`): add locators (`getByRole` /
   `getByLabel` / `getByTestId`) and actions that wait for what they trigger (a response,
   a state). Return values; no `expect`. JSDoc on public methods.
5. **Steps** (`src/steps/<area>`): `Given`/`When` act through fixtures, store hand-over
   values in `ctx`; `Then` asserts with web-first assertions. Expected data comes from the
   API oracle (`catalog`, `api`), never hard-coded demo data. Data the scenario creates
   comes from factories (`src/data`) and is cleaned up (`managedProducts`).
6. **Prove it**:
   - `npm run check`
   - `npx bddgen && npx playwright test -g "<title>"` on all browser projects (or `--project=api`)
   - `--repeat-each=3` on the new scenarios: 0 flaky.
7. Commit with a Conventional Commit message (scope = area).

Never: `waitForTimeout`, `nth()` without a justified exception, selectors in steps,
assertions in Page Objects, retries or skips to get green.
