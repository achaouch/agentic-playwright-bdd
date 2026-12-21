# AI-assisted testing workflow

How AI is used in this repository, what it is trusted with, and where a human decides.
This repository was built with Claude Code; this page states what that means in practice.

## Principles

1. **AI proposes, a human decides.** Plans, drafts and fixes from an agent are reviewed
   like a colleague's pull request: nothing reaches `main` unreviewed.
2. **The suite's rules bind the AI too.** The same ESLint rules, layering (Gherkin → steps
   → Page Objects) and "never hide a failure" policy apply to generated code. They are
   written down for the AI in `CLAUDE.md`, in the project skills and in the agent
   definitions, and enforced by lint and CI whatever wrote the code.
3. **Evidence over plausibility.** An agent's claim ("the locator changed", "the app is
   broken") is accepted only with evidence: snapshot, network call, failing then passing
   run.
4. **Transparency.** Agent outputs shown below are real, kept as produced; human edits
   are listed next to them.

## Building blocks

| Piece                      | Where                                 | Role                                                                                 |
| -------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------ |
| `CLAUDE.md`                | repo root                             | Conventions loaded in every Claude Code session: commands, layers, rules, demo facts |
| Project skills             | `.claude/skills/*/SKILL.md`           | Repeatable procedures, loaded when the task matches                                  |
| Playwright Test Agents     | `.claude/agents/playwright-test-*.md` | Planner, Generator, Healer (`npx playwright init-agents --loop=claude`)              |
| Playwright test MCP server | `.mcp.json`                           | Gives the agents a browser and the test runner of this config                        |
| Seed                       | `tests/agents/seed.spec.ts`           | Starting state of every agent session: storefront, signed out                        |
| `agents` project           | `playwright.config.ts`                | Exists only when `PLAYWRIGHT_AGENTS=1` (set by `.mcp.json`): never in the suite      |

### Project skills

| Skill               | Use it to                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| `add-scenario`      | Turn a request or a Planner plan into Gherkin + steps + Page Object methods, and prove it stable     |
| `triage-ci-failure` | Classify a failure (test defect, product defect, environment constraint) with evidence before fixing |
| `known-issue`       | Record a product defect or environment limit: KI entry, GitHub issue, `@fixme` or constraint         |

They encode procedures already followed by hand in this repo (for example the Cloudflare
challenge of KI-004 and the locked shared account of KI-014 were triaged that way).

### Playwright Test Agents, adapted to a BDD suite

`init-agents` generates agents for plain Playwright tests. This suite is Gherkin + Page
Objects, so each agent got a **"Project rules" section** appended to its definition,
overriding the generic guidance:

| Agent     | Generic behaviour                                 | Project rule                                                                                                                 |
| --------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Planner   | Explores the app, saves a Markdown test plan      | Plans in `specs/<area>.plan.md`; behaviour, not selectors; suspected defects listed with evidence, never encoded as expected |
| Generator | Writes a `.spec.ts` per scenario                  | Drafts only, in git-ignored `tests/agents/drafts/`; a human harvests locators into Page Objects                              |
| Healer    | Fixes failing tests; may mark them `test.fixme()` | Never edits `.features-gen/`, never weakens assertions or skips; stops and reports when the **app** is wrong                 |

The last row matters most: the generated Healer is told to _"do the most reasonable thing
possible to pass the test"_ and to mark stubborn tests `test.fixme()`. In a team that
treats a red test as information, that is a way to hide defects, so it is overridden.

> Re-running `npx playwright init-agents` regenerates the definitions: re-append the
> "Project rules" sections (`git diff .claude/agents` shows them).

## Workflow

```mermaid
flowchart LR
  P[Planner agent<br/>explores the app] -->|specs/area.plan.md| R1{Human review}
  R1 -->|scenarios kept, reworded| G[Gherkin<br/>features/area]
  R1 -->|suspected defect| KI[known-issue skill<br/>KNOWN_ISSUES + GitHub issue]
  G --> S[add-scenario skill<br/>steps + Page Objects]
  S --> CI[CI: lint, typecheck, bddgen, tests]
  CI -->|red| T[triage-ci-failure skill]
  T -->|test defect| H[Healer agent<br/>under project rules]
  T -->|product defect| KI
  H --> R2{Human review of the diff}
  R2 --> CI
```

## Running the agents

1. Open the repository in Claude Code and approve the `playwright-test` MCP server
   (`.mcp.json`) when asked.
2. Ask, for example: _"Use the playwright-test-planner agent to plan the tests of the
   contact page"_ or _"Use the playwright-test-healer agent to fix the failing scenario
   …"_.
3. Review the output as described below before anything is committed.

<a id="planner-run"></a>

## Planner run — product details page (2026-12-21)

**Request:** plan the tests of the product details page (signed out; checkout and `/auth/*`
out of scope), following the project rules. **Output, unedited:**
[`specs/product-details.plan.md`](../specs/product-details.plan.md) — 5 suites, 18 scenarios,
plus 4 suspected defects reported in its summary (its `planner_save_plan` tool only writes
scenarios, so they are recorded here).

### Human review

Every observation used was re-checked against the API or a browser before being trusted.

| Plan item                                      | Decision             | Why                                                                                                             |
| ---------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1.1 core information + 1.2 price matches API   | **Kept, merged**     | One `@smoke` scenario; expected values from the API oracle, not from the plan's examples                        |
| 2.2–2.4 quantity bounds (0, -3, 999999 → 1/99) | **Kept, reworded**   | Scenario Outline + one scenario for the "at most 99" message; bounds verified by hand                           |
| 3.4 favourites refused when signed out         | **Kept**             | Message verified ("Unauthorized, can not add product to your favorite list.")                                   |
| 4.1 out-of-stock product                       | **Kept**             | Product chosen through the API (`in_stock: false`), not "Long Nose Pliers" by name                              |
| 1.4 unknown product id → SD-2                  | **Kept as `@fixme`** | Confirmed defect → [KI-016](KNOWN_ISSUES.md#ki-016); the plan used `DOESNOTEXIST`, re-checked with a valid ULID |
| 3.1–3.3 add to cart / badge                    | Rejected             | Already covered by `features/cart/add-to-cart.feature` and the cart API suite                                   |
| 2.1 increase/decrease buttons, 1.3 reload, 5.3 | Rejected             | Low risk, little value over existing coverage                                                                   |
| 4.2–4.3 rentals, 5.1–5.2 related products      | Deferred             | 4.3 and 5.2 were not verified by the agent (it said so); slider needs a dedicated design                        |
| SD-1 rentals filed under "Drill"               | Documented           | Confirmed on all three rentals → [KI-015](KNOWN_ISSUES.md#ki-015), data issue, not automated                    |
| SD-3 console 401 errors when signed out        | Rejected             | Expected for an anonymous visitor                                                                               |
| SD-4 2.5 typed → 2                             | Rejected as a defect | Product decision, not automated                                                                                 |

**Result:** [`features/catalog/product-details.feature`](../features/catalog/product-details.feature)
— 6 scenarios (+1 `@fixme`), written with the `add-scenario` skill.

**Observed agent issues:** it miscounted its own scenarios (announced 16, wrote 18); its
first `planner_setup_page` call reported "seed test not found" and the tool wrote an empty
default seed into `tests/unit/` (removed); the plan's "File:" lines propose a
`features/product-details/` folder, while the repo groups features by domain (`catalog`).

<a id="healer-runs"></a>

## Healer runs (2026-12-21)

Both failures were **provoked on purpose** to exercise the agent; they are not app changes.

### 1 — Locator drift in a Page Object: healed

Injected change in `src/pages/CartPage.ts` (breaks _The cart shows each line and the total_):

```diff
-    this.cartTotal = page.getByTestId('cart-total');
+    this.cartTotal = page.getByTestId('total-price');
```

The Healer debugged the test (`test_debug`), read the DOM at the failure
(`<td data-test="cart-total">$160.14</td>`), and changed the Page Object back:

```diff
-    this.cartTotal = page.getByTestId('total-price');
+    this.cartTotal = page.getByTestId('cart-total');
```

No step, feature, assertion or generated spec was touched; the three other scenarios
broken by the same drift passed again. It left the two scenarios failing with
`SharedAccountLockedError` alone ("environment constraint, not something to heal").

**Review:** fix accepted (identical to the committed code, re-run by a human). Two remarks:
its explanation claims the attribute "was renamed in the app" — wrong, the test code had
changed (`git diff` would have shown it; the agent has no git tool); and it ran the whole
`chromium` project instead of the single scenario asked, which it reported itself.
Agent runs now use one worker (`playwright.config.ts`) to keep the machine load low.

### 2 — Real product defect: correctly not healed

`@fixme` was removed from the KI-009 scenario (_A search containing a short word still
finds the matching products_) and the Healer was asked to "fix" it. Its answer, summarised:
no change made; the UI lists 0 products for "a hammer" while the API returns 6 for
"hammer"; the two other search scenarios pass with the same Page Object, so locators are
fine; the behaviour matches KI-009; restoring `@fixme` is a human decision.

This is the behaviour the project rules ask for — the generic definition would have marked
the test `test.fixme()` itself or adapted it until green. `@fixme` was restored by hand.

## Limits and lessons

- Agents are fast at exploration and at mechanical locator repair; their **explanations**
  still need checking (wrong cause in run 1, unverified scenarios in the plan).
- Guardrails must be written down where the agent reads them: without the "Project rules"
  overrides, the Healer is instructed to turn red tests green by any reasonable means.
- Plans are inputs, not tests: 8 of the 18 planned items became 6 scenarios; 2 of the 4
  suspected defects were confirmed.
