# ADR-007 — Visual baselines rendered on CI, approved by hand

- **Status:** Accepted (2026-12-22)

## Context

Screenshots differ between operating systems (font rendering, anti-aliasing): baselines
taken on a developer's Mac fail on the Linux CI runners and the other way round. The tests
run against a shared public demo whose announcement bars, widgets, build stamp and catalog
change without notice.

## Decision

- Baselines are Linux renders only, produced on the same runner image as the nightly by
  the manual **Update visual baselines** workflow, then reviewed and committed by a human.
  A Docker image on the developer machine was the alternative; the workflow needs no local
  setup and cannot drift from the CI environment.
- `@visual` scenarios are skipped visibly on other operating systems (declared constraint
  in `src/config/constraints.ts`), never compared against a wrong baseline.
- Chromium only. Dynamic areas are masked by the Page Objects (`visualSnapshot()`); the
  pixel tolerance stays at 1 % instead of growing to absorb changing content.

## Consequences

- A baseline update is a reviewable commit of images, not a side effect of a test run.
- Developers cannot compare screenshots locally without Linux; the scenarios still
  generate and report as skipped, with the reason.
- A deliberate change of the demo's look fails the nightly until the baselines are
  refreshed, which is the point of the check.
- A page the CI runners cannot render faithfully is left out rather than approved broken:
  the product page, whose photos the hosted demo refuses to CI runners (KI-004).
