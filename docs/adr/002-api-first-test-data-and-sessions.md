# ADR-002 — API-first test data and sessions

- **Status:** Accepted (2026-12-19)

## Context

UI scenarios need signed-in users, carts and products. Building them through the UI makes
scenarios long, slow and fragile, and couples every test to the login and catalog pages.
Tests must stay independent and run in parallel on a shared public environment.

## Decision

- **Sessions:** a `setup` project signs the shared accounts in **through the API** and
  saves their `storageState` (JWT in `localStorage`). Scenarios pick a persona by tag:
  `@as-new-customer` (fresh account registered through the API — the default),
  `@as-customer`, `@as-admin`. Tokens expire after 5 minutes, so a worker-scoped cache
  renews them before expiry.
- **Data:** carts (`cartSeeder`) and products (`managedProducts`) are created through the
  API; products are deleted after the scenario.
- Only scenarios whose subject _is_ sign-in or registration use the UI forms.

## Consequences

- Short, declarative scenarios; one failure points at one behaviour.
- The SPA keeps the cart id in `sessionStorage`, which `storageState` does not capture: an
  init script plants it before the app boots.
- A locked shared account would block every dependent test: the setup reports it as a
  skipped, explained step and only scenarios needing that account fail (KI-014).
