# agentic-playwright-bdd

> 🚧 Work in progress — the full README (architecture, strategy, live report) lands in a later phase.

BDD test automation framework for the [Toolshop](https://practicesoftwaretesting.com) demo e-commerce
application, built with Playwright, playwright-bdd and Playwright Test Agents.

## Quickstart

```bash
nvm use               # Node LTS
npm ci
npx playwright install --with-deps
cp .env.example .env  # then fill in the public test accounts
npm run test:smoke
```
