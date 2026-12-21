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
