# ADR-003 — The API as test oracle for UI expectations

- **Status:** Accepted (2026-12-20)

## Context

The demo catalog is public and mutable: other visitors add and rename products, and the
database is reset periodically (ids change). Hard-coded expectations ("the first product is
Combination Pliers", "page 2 lists …") break for reasons unrelated to the product.

## Decision

UI scenarios ask the API what the UI should show (`CatalogLookup`): search results, filter
results, sort order, prices, purchasable or out-of-stock products. The oracle mirrors the
storefront's own defaults (price range 1–100, no rentals).

## Consequences

- Scenarios survive catalog changes and resets; they check consistency between UI and
  API, which is the real contract.
- A defect present in both the API and the UI is not caught by comparison alone: API
  scenarios check behaviour on their own (contracts, status codes, business rules), and
  some UI expectations stay explicit (e.g. KI-009 search).
