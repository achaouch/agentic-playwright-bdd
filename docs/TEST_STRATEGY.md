# Test strategy

## Context and goal

The system under test is **Toolshop** (`practicesoftwaretesting.com`), a public demo
e-commerce application with a REST API. It is shared with every visitor, reset periodically,
and seeded with intentional and accidental defects. The goal of this suite is to give fast,
trustworthy feedback on the business-critical journeys, and to report what is broken with
evidence rather than hide it.

## Risk-based scope

| Area                       | Business risk                           | Coverage                                                                                      |
| -------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------- |
| Checkout                   | Lost revenue, wrong invoices            | `@critical @e2e`: seeded cart → order → invoice checked through the API; four payment methods |
| Cart                       | Wrong totals, lost items                | UI (hybrid: cart seeded by API) and API lifecycle, quantity rules                             |
| Catalog                    | Shoppers cannot find products           | Search, filters, sort order, pagination, product details — UI vs API oracle                   |
| Authentication & accounts  | Account takeover, data leaks, lock-outs | Sign-in/out, registration, access control (401/403), token misuse                             |
| Product management (admin) | Catalog corruption                      | API CRUD, validation (422), authorization — found KI-005 (critical)                           |
| Accessibility              | Excluded users, legal exposure          | axe-core WCAG 2.1 A/AA on key pages; manual review where axe is blind                         |

Out of scope: performance and load (shared public demo), security beyond access control,
visual regression (roadmap), payment providers (the demo has none).

## Levels

```mermaid
flowchart TB
  E["UI end-to-end — @e2e, few<br/>full journeys, 4 browser projects"]
  H["Hybrid — API setup, UI verification<br/>(cart seeding, published product)"]
  UI["UI functional — one behaviour per scenario"]
  A["API — contracts (zod), status codes, negatives"]
  U["Framework self-tests — factories, config, utils"]
  E --- H --- UI --- A --- U
```

- **API first for setup:** accounts, carts and products are created through the API;
  the UI is only driven for the behaviour under test. This keeps scenarios short,
  independent and parallel.
- **API as oracle:** UI expectations (product lists, sort order, prices) come from the
  API at run time, never from hard-coded demo data.
- **Contracts:** every API response the suite relies on is validated with zod; tolerated
  deviations are explicit and documented (KI-003, KI-008).

## Test design rules

Declarative Gherkin (≤ 8 steps, `Background`, `Scenario Outline`), one behaviour per
scenario, assertions only in `Then`, Page Objects without assertions, accessible locators.
See [`CLAUDE.md`](../CLAUDE.md) and the [architecture](ARCHITECTURE.md).

## Tags and execution

| Tag                                           | Meaning                                     | Where it runs                      |
| --------------------------------------------- | ------------------------------------------- | ---------------------------------- |
| `@smoke`                                      | Must always work; fast                      | Every push (Chromium) + nightly    |
| `@regression`                                 | Everything else                             | Nightly, 4 browser projects        |
| `@critical`                                   | Revenue or security impact                  | Both                               |
| `@e2e`                                        | Multi-page journey                          | Both, per tag                      |
| `@api`                                        | No browser, `api` project                   | Every push + nightly               |
| `@a11y`                                       | Accessibility audit                         | Nightly (+ storefront in smoke)    |
| `@auth` `@catalog` `@cart` `@checkout`        | Functional domain                           | `npx playwright test --grep @cart` |
| `@as-new-customer` `@as-customer` `@as-admin` | Persona of the scenario                     | —                                  |
| `@fixme`                                      | Blocked by a known product defect           | Reported as fixme, never silent    |
| `@auth-form`                                  | Opens `/auth/*` (Cloudflare on CI, KI-004)  | Skipped visibly on CI only         |
| `@browsing-journey`                           | Storefront pages, then `/checkout` (KI-004) | Skipped visibly on CI only         |

Per run: 49 UI scenarios × 4 browser projects + 33 API scenarios = **229 tests**, plus
framework self-tests. Pushes run the smoke and API subset in a few minutes; the nightly
regression is sharded on 4 runners and published with trends.

## Test data

- Generated with faker (seed via `FAKER_SEED` for reproduction), unique through
  `randomUUID` so parallel workers and CI shards never collide.
- Created per scenario through the API; products are deleted afterwards
  (`managedProducts`). Nothing relies on data another scenario created.
- Shared demo accounts come from `.env` / CI secrets only and are used only by scenarios
  about them (they can be locked by anyone, KI-014).

## Flakiness policy

- No `waitForTimeout`: actions wait for the response or state they cause.
- Retries only on CI (2), with a trace on the first retry; a test passing on retry is
  reported as flaky and investigated, not accepted.
- New scenarios are run with `--repeat-each` before merging.
- Environment causes are checked first (demo reset, Cloudflare, locked account) — see the
  `triage-ci-failure` skill.

## Defects and known issues

A failure is information. Product defects are documented in
[`KNOWN_ISSUES.md`](KNOWN_ISSUES.md) (16 so far, including a critical authorization flaw),
each with a GitHub issue; the affected scenario is tagged `@fixme` only after confirming
it fails for that reason. Environment limits are declared constraints; known accessibility
violations are a tracked baseline. See [ADR-004](adr/004-never-hide-failures.md).

## Reporting

- **Pull requests:** Playwright HTML report and failure traces as artifacts; GitHub
  annotations on the failing lines.
- **Nightly:** merged HTML report and Allure report with history, published on GitHub
  Pages; failed API calls attached to failing tests.

## AI assistance

Playwright Test Agents and Claude Code are used under written guardrails; their output is
reviewed like any contribution. See [`AI_AGENTS_WORKFLOW.md`](AI_AGENTS_WORKFLOW.md).
