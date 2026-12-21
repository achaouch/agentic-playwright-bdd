import 'dotenv/config';
import { z } from 'zod';
import { ENVIRONMENTS, type EnvironmentName } from './environments';

const environmentNames = Object.keys(ENVIRONMENTS) as [EnvironmentName, ...EnvironmentName[]];

const booleanFromString = z
  .enum(['true', 'false', '1', '0'])
  .transform((value) => value === 'true' || value === '1');

const optionalEmail = z.email().optional();
const optionalSecret = z.string().min(1).optional();

const EnvSchema = z.object({
  TEST_ENV: z.enum(environmentNames).default('prod'),
  BASE_URL: z.url().optional(),
  API_URL: z.url().optional(),
  CI: booleanFromString.default(false),
  FAKER_SEED: z.coerce.number().int().nonnegative().optional(),
  CUSTOMER_EMAIL: optionalEmail,
  CUSTOMER_PASSWORD: optionalSecret,
  CUSTOMER2_EMAIL: optionalEmail,
  CUSTOMER2_PASSWORD: optionalSecret,
  ADMIN_EMAIL: optionalEmail,
  ADMIN_PASSWORD: optionalSecret,
});

type RawEnv = z.infer<typeof EnvSchema>;

/** Roles backed by the public test accounts documented on the Toolshop site. */
export type UserRole = 'customer' | 'customer2' | 'admin';

export interface Credentials {
  readonly email: string;
  readonly password: string;
}

export interface TestConfig {
  readonly envName: EnvironmentName;
  readonly baseUrl: string;
  readonly apiUrl: string;
  readonly isCI: boolean;
  /** Operating system of the run (screenshots are compared against same-OS baselines). */
  readonly platform: NodeJS.Platform;
  /** Fixed seed to reproduce generated test data; random when undefined. */
  readonly fakerSeed: number | undefined;
  /**
   * Returns the credentials of a test account, read from the environment.
   * Throws with an actionable message when they are missing, so a misconfigured
   * run fails fast instead of producing misleading login failures.
   */
  credentials(role: UserRole): Credentials;
}

function parseEnv(source: Readonly<Record<string, string | undefined>>): RawEnv {
  // `KEY=` in a .env file yields an empty string: treat it as "not set".
  const defined = Object.fromEntries(Object.entries(source).filter(([, value]) => value !== ''));
  const result = EnvSchema.safeParse(defined);
  if (!result.success) {
    throw new Error(`Invalid test environment configuration:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

function buildConfig(raw: RawEnv, platform: NodeJS.Platform): TestConfig {
  const target = ENVIRONMENTS[raw.TEST_ENV];
  const accounts: Record<UserRole, { email?: string | undefined; password?: string | undefined }> =
    {
      customer: { email: raw.CUSTOMER_EMAIL, password: raw.CUSTOMER_PASSWORD },
      customer2: { email: raw.CUSTOMER2_EMAIL, password: raw.CUSTOMER2_PASSWORD },
      admin: { email: raw.ADMIN_EMAIL, password: raw.ADMIN_PASSWORD },
    };

  return Object.freeze({
    envName: raw.TEST_ENV,
    baseUrl: raw.BASE_URL ?? target.baseUrl,
    apiUrl: raw.API_URL ?? target.apiUrl,
    isCI: raw.CI,
    platform,
    fakerSeed: raw.FAKER_SEED,
    credentials(role: UserRole): Credentials {
      const { email, password } = accounts[role];
      if (!email || !password) {
        const prefix = role.toUpperCase();
        throw new Error(
          `Missing credentials for role "${role}": set ${prefix}_EMAIL and ${prefix}_PASSWORD ` +
            '(see .env.example).',
        );
      }
      return { email, password };
    },
  });
}

/**
 * Builds a validated configuration from a set of environment variables.
 * Exposed for unit tests; runtime code should use {@link config}.
 */
export function loadConfig(
  source: Readonly<Record<string, string | undefined>>,
  platform: NodeJS.Platform = process.platform,
): TestConfig {
  return buildConfig(parseEnv(source), platform);
}

/** Validated, immutable test configuration. Single source of truth for URLs and accounts. */
export const config: TestConfig = loadConfig(process.env);
