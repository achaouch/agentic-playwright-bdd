# agentic-playwright-bdd — instructions for Claude Code

QA automation showcase: Playwright + playwright-bdd (Gherkin), TypeScript strict, against the
public Toolshop demo (`practicesoftwaretesting.com`, API `api.practicesoftwaretesting.com`).
Everything committed is in English.

## Commands

- `npm run check` — lint (0 warning), format, typecheck, `bddgen`, unit tests. Run before
  every commit.
- `npx bddgen` — **always** before `playwright test`: specs in `.features-gen/` are generated
  from `features/` and stale specs miss fixtures. The `npm run test*` scripts do it.
- `npm test`, `npm run test:smoke`, `test:api`, `test:a11y`, … — see `package.json`.
- One scenario: `npx bddgen && npx playwright test -g "<scenario title>" --project=chromium`.

## Architecture (where code goes)

- `features/<area>/*.feature` — declarative Gherkin, ≤ 8 steps, business language.
- `src/steps/<area>/*.steps.ts` — step definitions: orchestrate fixtures, **assert only in
  `Then`**. No locator or `page.*` call (enforced by ESLint).
- `src/pages`, `src/components` — Page Objects: locators and actions, return state, never
  `expect` (enforced). JSDoc on public methods.
- `src/api` — typed clients + zod contracts; `src/fixtures` — typed fixtures (`test` in
  `src/fixtures/index.ts`); `src/data` — faker factories/builders; `src/a11y` — axe audit.

## Rules that are easy to break

- Locators: `getByRole` / `getByLabel` / `getByTestId` (`data-test`). No XPath, no CSS
  chains, no `nth()` without a justified ESLint exception. Never `waitForTimeout`: wait for
  a state, a response or a web-first assertion.
- Tests create their own data, through the API when possible, and run in parallel.
  Personas by tag: `@as-new-customer` (fresh account) by default; `@as-customer` /
  `@as-admin` only when the scenario is about the documented shared account.
- Products created by a scenario go through the `managedProducts` fixture (deleted
  afterwards). Never leave data on the shared demo.
- Tags: one of `@smoke` / `@regression`, plus `@critical`, `@e2e`, `@api`, `@a11y`,
  `@visual` and a domain tag (`@auth`, `@catalog`, `@cart`, `@checkout`).
- Never hide a failure. A product defect → `@fixme` with a comment linking
  `docs/KNOWN_ISSUES.md#ki-xxx` and its GitHub issue, after confirming the scenario fails
  for that reason. An environment limit → declared constraint (`src/config/constraints.ts`).
  No blind retry, no silently disabled test, no weakened assertion.

## Demo environment facts

- Shared accounts come from `.env` only (never hard-coded). Never submit a wrong password
  for them: they lock after 3 attempts (HTTP 423, KI-014).
- `/auth/*` pages show a Cloudflare challenge on CI runners (KI-004): never bypass it.
- The demo database resets periodically: ids change, and a run overlapping a reset fails
  en masse. Re-run before debugging.
- The UI JWT lives in `localStorage['auth-token']` (5 min); the cart id in
  `sessionStorage['cart_id']`.

## Git

Conventional Commits with the scopes of `commitlint.config.ts`; Husky runs lint-staged and
commitlint. Push to `main` only when asked.

## AI workflow

Playwright Test Agents and project skills: see `docs/AI_AGENTS_WORKFLOW.md`. Skills in
`.claude/skills/`: `add-scenario`, `triage-ci-failure`, `known-issue`.
