/**
 * Known target environments. A target can be overridden field by field through
 * `BASE_URL` / `API_URL`, e.g. to point at a preview deployment.
 */
export const ENVIRONMENTS = {
  /** Public hosted Toolshop instance (default). */
  prod: {
    baseUrl: 'https://practicesoftwaretesting.com',
    apiUrl: 'https://api.practicesoftwaretesting.com',
  },
  /** Self-hosted via the official docker-compose setup of the Toolshop repository. */
  local: {
    baseUrl: 'http://localhost:4200',
    apiUrl: 'http://localhost:8091',
  },
} as const satisfies Record<string, { baseUrl: string; apiUrl: string }>;

export type EnvironmentName = keyof typeof ENVIRONMENTS;
