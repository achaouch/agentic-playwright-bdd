import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import playwright from 'eslint-plugin-playwright';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: [
      'node_modules/',
      '.features-gen/',
      'tests/agents/drafts/',
      '.playwright-mcp/',
      'allure-history/',
      // Tool configuration in plain JavaScript (outside the TypeScript project).
      'allurerc.mjs',
      'playwright-report/',
      'blob-report/',
      'test-results/',
      'allure-results/',
      'allure-report/',
    ],
  },
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      globals: globals.node,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true, allowTypedFunctionExpressions: true },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      'no-console': 'error',
      eqeqeq: ['error', 'always'],
    },
  },
  {
    // Playwright rules for everything that runs inside the test runner.
    files: ['src/**/*.ts', 'tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-wait-for-selector': 'error',
      'playwright/no-force-option': 'error',
      'playwright/no-page-pause': 'error',
      'playwright/no-element-handle': 'error',
      'playwright/no-eval': 'error',
      'playwright/no-focused-test': 'error',
      'playwright/no-skipped-test': ['error', { allowConditional: true }],
      'playwright/no-nth-methods': 'error',
      'playwright/no-raw-locators': ['error', { allowed: [] }],
      'playwright/prefer-web-first-assertions': 'error',
      'playwright/no-useless-await': 'error',
      'playwright/prefer-to-have-count': 'error',
      'playwright/prefer-to-have-length': 'error',
      // Steps are not test() blocks: expect() lives in Then steps by design.
      'playwright/no-standalone-expect': 'off',
      'playwright/expect-expect': 'off',
    },
  },
  {
    // Rule 4: Page Objects & components return state, they never assert.
    files: ['src/pages/**/*.ts', 'src/components/**/*.ts', 'src/api/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@playwright/test',
              importNames: ['expect'],
              message: 'Page Objects / API clients return state; assert in Then steps only.',
            },
          ],
        },
      ],
    },
  },
  {
    // Rule 1: no selectors or raw page interactions in step definitions.
    files: ['src/steps/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.object.name='page'][callee.property.name=/^(click|fill|locator|getBy.*|goto|type|press|check|selectOption|\\$|\\$\\$)$/]",
          message: 'Steps must call business methods on Page Objects, not raw page APIs.',
        },
      ],
    },
  },
  prettier,
);
