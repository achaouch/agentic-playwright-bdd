## What & why

<!-- What does this PR change, and which risk / requirement does it cover? -->

## Type of change

- [ ] New scenarios / coverage
- [ ] Framework (fixtures, Page Objects, API clients, config)
- [ ] Fix of a failing / flaky test (root cause described below)
- [ ] CI / tooling / docs

## Checklist

- [ ] Gherkin is declarative (business language, ≤ 8 steps per scenario)
- [ ] No selector or raw `page.*` call in step definitions
- [ ] No `waitForTimeout`, no `force: true`, no unjustified `nth()`
- [ ] Assertions only in `Then` steps; Page Objects return state
- [ ] Scenarios create their own data and can run in parallel
- [ ] Tags applied (`@smoke` / `@regression` / `@api` / `@critical` / domain tag)
- [ ] `npm run check` and the impacted suites pass locally
- [ ] Any `test.fixme` links to an open issue

## Evidence

<!-- Report screenshot, trace link, or command output. -->
