# ADR-005 — Reporting: Playwright HTML + Allure 3 on GitHub Pages

- **Status:** Accepted (2026-12-21)

## Context

Developers need per-test debugging material (traces, screenshots, videos); managers and
recruiters need a readable, shareable view with trends. The nightly regression is sharded
on 4 runners.

## Decision

- Shards write **blob reports**, merged into one Playwright HTML report
  (`playwright merge-reports`).
- **allure-playwright** writes Allure results; **Allure 3** (npm `allure`, no Java)
  generates the report. Its history (`history.jsonl`) is restored from the published site
  before each generation and published again, which gives trends without a database.
- `pages.yml` publishes both on GitHub Pages after each nightly run, failing runs
  included.

## Consequences

- One public link for the latest results; PR runs keep reports as artifacts only.
- History lives on the published site: if Pages is reset, trends restart from zero.
