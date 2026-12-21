# Architecture

## Layers

Each layer only talks to the one below it; the boundaries are enforced by ESLint
(`no-restricted-syntax` forbids `page.*` and locators in steps, `no-restricted-imports`
forbids `expect` in Page Objects and API clients).

```mermaid
flowchart TB
  F["features/**/*.feature<br/>Gherkin — business language"] -->|bddgen| G[".features-gen/<br/>generated Playwright specs"]
  G --> S["src/steps<br/>step definitions — orchestrate, assert in Then only"]
  S --> FX["src/fixtures<br/>typed fixtures: pages, api, session, data, ctx"]
  FX --> P["src/pages · src/components<br/>Page Objects — locators + actions, return state"]
  FX --> A["src/api<br/>typed clients + zod contracts + catalog oracle"]
  FX --> D["src/data<br/>faker factories, builders, static reference data"]
  FX --> X["src/a11y<br/>axe-core audit + known violations"]
  P --> APP[(Toolshop UI)]
  A --> API[(Toolshop API)]
  C["src/config<br/>env (zod), environments, constraints"] -.-> FX
  U["src/utils<br/>money, jwt, collections, unique ids"] -.-> P & A & S
```

| Folder            | Responsibility                                                                                           |
| ----------------- | -------------------------------------------------------------------------------------------------------- |
| `features/`       | Declarative scenarios grouped by domain (`auth`, `catalog`, `cart`, `checkout`, `api`, `a11y`, `visual`) |
| `src/steps/`      | One file per domain; custom parameter types in `parameterTypes.ts` fail typos at generation time         |
| `src/fixtures/`   | Merged into a single `test` (`src/fixtures/index.ts`) from which `Given/When/Then` are created           |
| `src/pages/`      | One class per page (`BasePage`: `open()`, `isCurrent()`, header, toast)                                  |
| `src/components/` | Reusable parts: header, product card, cart line, address form, toast                                     |
| `src/api/`        | `ToolshopApi` facade (`.as(token)`), one client per resource, `ApiResponse` with `data(status)`          |
| `src/data/`       | Factories seeded by `FAKER_SEED`, unique values from `randomUUID` (parallel-safe)                        |
| `src/config/`     | Environment loading and validation, declared environment constraints (KI-004)                            |
| `tests/setup/`    | `setup` project: signs shared accounts in through the API and saves their `storageState`                 |
| `tests/unit/`     | Self-tests of the framework (config, factories, utils, classification) — no browser                      |
| `tests/agents/`   | Seed of the Playwright Test Agents, only loaded with `PLAYWRIGHT_AGENTS=1`                               |

## Fixtures

```mermaid
flowchart LR
  api[api: ToolshopApi] --> data[ctx · registeredCustomer]
  data --> auth[session · storageState]
  sharedSessions[[sharedSessions<br/>worker scope]] --> auth
  auth --> shop[catalog · cartSeeder · managedProducts]
  shop --> test((test))
  pages[pages: homePage, productPage, cartPage, …, accessibility] --> test
  diag[page + failed-api-calls.json] --> test
  env[environmentConstraints<br/>auto] --> test
```

- **`session`** is chosen by the scenario's persona tag: `@as-new-customer` registers a
  fresh account through the API, `@as-customer` / `@as-admin` reuse the shared account's
  token (renewed per worker before its 5-minute expiry). The token is planted in
  `localStorage` through `storageState`: no scenario signs in through the UI unless sign-in
  is what it tests.
- **`ctx`** (`ScenarioContext`) is the typed replacement of Cucumber's `World`: values handed
  from one step to the next, one instance per scenario.
- **`catalog`** is the test oracle: expected product lists come from the API, because the
  public catalog is shared and changes between runs.
- **`cartSeeder`** builds a cart through the API and hands it to the browser
  (`sessionStorage`), **`managedProducts`** publishes products and deletes them afterwards.
- The **`page`** override records failed API calls and attaches them to failing tests.

## Projects

| Project                                          | Runs                                               | Depends on |
| ------------------------------------------------ | -------------------------------------------------- | ---------- |
| `unit`                                           | `tests/unit` (framework self-tests)                | —          |
| `setup`                                          | `tests/setup` (shared sessions)                    | —          |
| `api`                                            | scenarios tagged `@api`, once, no browser          | —          |
| `chromium`, `firefox`, `webkit`, `mobile-chrome` | every other scenario, once per browser             | `setup`    |
| `agents`                                         | agent seed and drafts (`PLAYWRIGHT_AGENTS=1` only) | —          |

## Pipelines

```mermaid
flowchart LR
  subgraph PR["Every push / pull request — ci.yml"]
    Q[lint · format · typecheck · bddgen · unit] --> T["@smoke on chromium + all @api"]
  end
  subgraph N["Every night — nightly.yml"]
    S1[shard 1/4] & S2[shard 2/4] & S3[shard 3/4] & S4[shard 4/4] --> M[merge blob reports<br/>+ Allure results]
  end
  M --> P["pages.yml<br/>Allure (with history) + HTML report<br/>on GitHub Pages"]
```
