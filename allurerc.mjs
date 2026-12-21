import { defineConfig } from 'allure';

/**
 * Allure 3 report configuration. `historyPath` keeps one line per generated report: CI
 * restores it from the published site before generating, which gives the trend charts.
 */
export default defineConfig({
  name: 'agentic-playwright-bdd — Toolshop',
  output: './allure-report',
  historyPath: './allure-history/history.jsonl',
  historyLimit: 30,
  plugins: {
    awesome: {
      options: {
        reportName: 'agentic-playwright-bdd — Toolshop',
        reportLanguage: 'en',
        groupBy: ['parentSuite', 'suite', 'subSuite'],
      },
    },
  },
});
