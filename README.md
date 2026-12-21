# agentic-playwright-bdd

BDD test automation of a real e-commerce application — UI on 4 browser projects, API
contracts and accessibility — built with Playwright, playwright-bdd and TypeScript, and
maintained with AI agents under written guardrails. It found 16 documented issues in the
app, including a critical authorization flaw.

[![CI](https://github.com/achaouch/agentic-playwright-bdd/actions/workflows/ci.yml/badge.svg)](https://github.com/achaouch/agentic-playwright-bdd/actions/workflows/ci.yml)
[![Nightly regression](https://github.com/achaouch/agentic-playwright-bdd/actions/workflows/nightly.yml/badge.svg)](https://github.com/achaouch/agentic-playwright-bdd/actions/workflows/nightly.yml)
[![Test report](https://img.shields.io/badge/report-Allure%20%7C%20Playwright-blue)](https://achaouch.github.io/agentic-playwright-bdd/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**Live report of the latest nightly run:** <https://achaouch.github.io/agentic-playwright-bdd/>

System under test: [Toolshop](https://practicesoftwaretesting.com) — a public demo shop with
a REST API ([api.practicesoftwaretesting.com](https://api.practicesoftwaretesting.com)).

![The end-to-end checkout scenario running on Chromium: search, product page, cart, billing address, payment and order confirmation](docs/assets/demo.gif)

_The `@critical @e2e` checkout journey, recorded by Playwright (slowed down) and regenerated
with `npm run demo:gif`._

## Highlights

- **231 tests per run:** 49 UI scenarios × Chromium, Firefox, WebKit, mobile Chrome, 2
  visual regression scenarios and 33 API scenarios; smoke on every push, full regression
  nightly on 4 shards.
- **Declarative Gherkin, strict layers:** steps never touch locators, Page Objects never
  assert — enforced by ESLint, not by convention.
- **API-first:** sessions, carts and products are created through the API; the API is also
  the oracle of UI expectations on a shared, changing catalog.
- **Contracts and negatives:** zod schemas on every response used; 401/403/404/409/422
  scenarios; forged and revoked tokens.
- **Accessibility:** axe-core WCAG 2.1 A/AA audit, with a tracked baseline of known
  violations so that any new one fails.
- **Failures are never hidden:** product defects → `@fixme` + GitHub issue, environment
  limits → declared constraints, all visible in the reports ([known issues](docs/KNOWN_ISSUES.md)).
- **AI-assisted, human-reviewed:** Playwright Test Agents + Claude Code with project rules,
  skills, and documented reviews of real agent runs.

## Stack

| Concern          | Tools                                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------------- |
| Runner & BDD     | `@playwright/test` 1.66, `playwright-bdd` 10                                                               |
| Language         | TypeScript (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)                              |
| Data & contracts | `@faker-js/faker`, `zod` 4                                                                                 |
| Accessibility    | `@axe-core/playwright`                                                                                     |
| Quality gates    | ESLint (`typescript-eslint` strict + `eslint-plugin-playwright`), Prettier, Husky, lint-staged, commitlint |
| Reporting        | Playwright HTML (merged blob reports), Allure 3, GitHub Pages                                              |
| CI               | GitHub Actions: PR checks, nightly sharded regression, Pages publication                                   |
| AI               | Playwright Test Agents (planner, generator, healer), Claude Code                                           |

## Architecture

```mermaid
flowchart LR
  F[features/*.feature] -->|bddgen| G[.features-gen specs]
  G --> S[src/steps]
  S --> FX[src/fixtures]
  FX --> P[src/pages + components] --> UI[(Toolshop UI)]
  FX --> A[src/api + zod contracts] --> API[(Toolshop API)]
  FX --> D[src/data factories]
  FX --> X[src/a11y axe audit]
```

Details: [ARCHITECTURE.md](docs/ARCHITECTURE.md) — layers, fixtures, projects, pipelines.

## Test strategy in short

Risk-based coverage of checkout (`@critical`), cart, catalog, accounts, product
administration, accessibility and visual regression (masked dynamic areas); API-first setup; UI checked against the API; one
behaviour per scenario; no fixed waits; retries on CI only to detect flakiness.
Full version: [TEST_STRATEGY.md](docs/TEST_STRATEGY.md).

## Quickstart

```bash
npm ci
npx playwright install --with-deps
cp .env.example .env     # fill in the public demo accounts shown on the Toolshop login page
npm run test:smoke
npm run report
```

Requires Node LTS (`.nvmrc`).

## Scripts

| Command                   | What it does                                                  |
| ------------------------- | ------------------------------------------------------------- |
| `npm test`                | Everything: unit, setup, API, 4 browser projects              |
| `npm run test:smoke`      | `@smoke` scenarios                                            |
| `npm run test:regression` | `@regression` scenarios                                       |
| `npm run test:critical`   | `@critical` scenarios                                         |
| `npm run test:e2e`        | `@e2e` journeys                                               |
| `npm run test:api`        | API project only (no browser)                                 |
| `npm run test:a11y`       | Accessibility audits                                          |
| `npm run test:chromium`   | Every UI scenario on Chromium only                            |
| `npm run test:ui`         | Playwright UI mode                                            |
| `npm run test:headed`     | Chromium, headed                                              |
| `npm run test:unit`       | Framework self-tests                                          |
| `npm run report`          | Open the last Playwright HTML report                          |
| `npm run report:allure`   | Generate and open the Allure report of the last run           |
| `npm run check`           | Lint, format, typecheck, `bddgen`, unit tests (pre-push gate) |
| `npm run demo:gif`        | Re-record the README animation (needs ffmpeg)                 |

### Run by tag or scenario

```bash
npx bddgen && npx playwright test --grep "@cart"                    # one domain
npx bddgen && npx playwright test --grep "@checkout" --grep-invert "@fixme"
npx bddgen && npx playwright test -g "The cart shows each line and the total" --project=webkit
```

Tags: `@smoke` `@regression` `@critical` `@e2e` `@api` `@a11y` `@visual` · domains `@auth` `@catalog`
`@cart` `@checkout` · personas `@as-new-customer` `@as-customer` `@as-admin` · `@fixme`
(known defect) · `@auth-form` / `@browsing-journey` (skipped on CI,
KI-004).

## Design decisions

| ADR                                                     | Decision                                   |
| ------------------------------------------------------- | ------------------------------------------ |
| [001](docs/adr/001-playwright-bdd-vs-cucumberjs.md)     | playwright-bdd rather than Cucumber.js     |
| [002](docs/adr/002-api-first-test-data-and-sessions.md) | API-first test data and sessions           |
| [003](docs/adr/003-api-as-test-oracle.md)               | The API as oracle of UI expectations       |
| [004](docs/adr/004-never-hide-failures.md)              | Never hide a failure                       |
| [005](docs/adr/005-reporting-allure-and-pages.md)       | Playwright HTML + Allure 3 on GitHub Pages |
| [006](docs/adr/006-ai-agents-under-guardrails.md)       | AI agents under written guardrails         |

## AI-assisted testing

This repository was built with Claude Code and uses the Playwright Test Agents — with the
same rules as human contributors, written where the AI reads them:

- [`CLAUDE.md`](CLAUDE.md) — conventions loaded in every session;
- [project skills](.claude/skills) — `add-scenario`, `triage-ci-failure`, `known-issue`;
- [agent definitions](.claude/agents) — planner, generator, healer, each with "Project
  rules" (for example, the healer may not skip or weaken a test, and stops when the app is
  wrong).

Real runs are documented in [AI_AGENTS_WORKFLOW.md](docs/AI_AGENTS_WORKFLOW.md): a Planner
plan reviewed into Gherkin (8 of 18 items kept, 2 defects confirmed), a provoked locator
drift healed in the Page Object, and a real defect the Healer correctly refused to "fix".

## Known issues found

16 issues documented with evidence in [KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md), each with a
GitHub issue — among them: products can be created and changed **without authentication**
(KI-005), negative prices accepted (KI-006), multi-word searches failing (KI-009), and
accessibility violations (KI-011 to KI-013).

## Roadmap

- Self-hosted Toolshop (`docker compose`) in CI, to run `@auth-form` and `@browsing-journey` scenarios and avoid
  shared-account lock-outs (exit plan of KI-004 and KI-014).
- Rental products and related products (deferred from the Planner review).
- Allure quality gate and Slack summary of the nightly run.

## License

[MIT](LICENSE)
