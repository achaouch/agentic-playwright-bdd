import { RuleConfigSeverity, type UserConfig } from '@commitlint/types';

const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      RuleConfigSeverity.Error,
      'always',
      [
        'auth',
        'catalog',
        'cart',
        'checkout',
        'api',
        'a11y',
        'visual',
        'framework',
        'config',
        'ci',
        'deps',
        'docs',
        'agents',
        'report',
      ],
    ],
    'body-max-line-length': [RuleConfigSeverity.Warning, 'always', 100],
  },
};

export default config;
