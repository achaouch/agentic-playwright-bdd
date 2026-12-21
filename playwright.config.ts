import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { config } from './src/config/env';

/**
 * Gherkin features are compiled by `bddgen` into Playwright specs under `.features-gen/`.
 * All projects below share this generated test directory and are routed by tags.
 */
const bddTestDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: ['src/steps/**/*.ts', 'src/fixtures/**/*.ts'],
  featuresRoot: 'features',
  missingSteps: 'fail-on-gen',
});

/** API scenarios need no browser: run them once, not once per browser. */
const API_TAG = /@api(\s|$)/;
/** Visual baselines are approved for one browser (chromium): other browsers skip them. */
const VISUAL_TAG = /@visual(\s|$)/;

/**
 * Set by `.mcp.json` for the Playwright Test Agents (planner, generator, healer) only: adds
 * the `agents` project holding their seed and draft tests, never run by the regular suite.
 */
const forAgents = process.env.PLAYWRIGHT_AGENTS === '1';

/**
 * Set by `npm run demo:gif` only: records every test in HD, slowed down so that a viewer can
 * follow the journey, for the animation of the README (scripts/record-demo-gif.sh).
 */
const recordDemo = process.env.RECORD_DEMO === '1';

export default defineConfig({
  testDir: bddTestDir,
  fullyParallel: true,
  forbidOnly: config.isCI,
  retries: config.isCI ? 2 : 0,
  ...(config.isCI && { workers: 2 }),
  // Agents drive the tests interactively on a developer machine: one worker keeps it cool.
  ...(forAgents && { workers: 1 }),
  timeout: 30_000,
  expect: {
    timeout: 7_000,
    // Anti-aliasing differs slightly between runs; a real regression moves far more pixels.
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled', caret: 'hide' },
  },
  // Baselines live outside the generated specs, per project and OS (rendering is OS-specific).
  snapshotPathTemplate: 'visual-baselines/{testFileDir}/{arg}-{projectName}-{platform}{ext}',
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    // Raw results for the Allure report (trends, categories) published on GitHub Pages.
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        environmentInfo: {
          environment: config.envName,
          baseUrl: config.baseUrl,
          apiUrl: config.apiUrl,
        },
      },
    ],
    // Sharded nightly runs merge their blob reports into one HTML report.
    ...(config.isCI ? ([['blob'], ['github']] as const) : []),
  ],
  use: {
    baseURL: config.baseUrl,
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: recordDemo ? { mode: 'on', size: { width: 1280, height: 720 } } : 'retain-on-failure',
    ...(recordDemo && { launchOptions: { slowMo: 900 } }),
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },
  projects: [
    {
      // Framework self-tests (config, factories, utils): plain Playwright tests, no browser.
      name: 'unit',
      testDir: './tests/unit',
      testMatch: /.*\.spec\.ts$/,
    },
    {
      // Authenticates the shared demo accounts once, through the API (see tests/setup).
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /.*\.setup\.ts$/,
    },
    {
      name: 'api',
      grep: API_TAG,
    },
    {
      name: 'chromium',
      grepInvert: API_TAG,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      grepInvert: [API_TAG, VISUAL_TAG],
      dependencies: ['setup'],
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      grepInvert: [API_TAG, VISUAL_TAG],
      dependencies: ['setup'],
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'mobile-chrome',
      grepInvert: [API_TAG, VISUAL_TAG],
      dependencies: ['setup'],
      use: { ...devices['Pixel 7'] },
    },
    ...(forAgents
      ? [
          {
            // Seed page of the agents and generator drafts (see docs/AI_AGENTS_WORKFLOW.md).
            name: 'agents',
            testDir: './tests/agents',
            use: { ...devices['Desktop Chrome'] },
          },
        ]
      : []),
  ],
});
