import type { UserRole } from '@config/env';

/**
 * Who the browser is signed in as when a scenario starts, selected by a tag:
 * - `@as-new-customer` — a fresh account registered through the API for this scenario
 *   (default choice: isolated, parallel-safe, free to mutate cart and profile);
 * - `@as-customer`, `@as-admin` — shared, pre-seeded accounts prepared by the setup
 *   project; for read-only scenarios that need seeded data (history, admin rights).
 */
export const PERSONA_TAGS = {
  '@as-new-customer': 'new-customer',
  '@as-customer': 'customer',
  '@as-admin': 'admin',
} as const satisfies Record<string, Persona>;

export type Persona = 'new-customer' | Extract<UserRole, 'customer' | 'admin'>;

/** Resolves the persona requested by a scenario's tags (`undefined` = anonymous visitor). */
export function personaFromTags(tags: readonly string[]): Persona | undefined {
  const personas = Object.entries(PERSONA_TAGS)
    .filter(([tag]) => tags.includes(tag))
    .map(([, persona]) => persona);
  if (personas.length > 1) {
    throw new Error(`A scenario can only use one persona tag, got: ${personas.join(', ')}`);
  }
  return personas[0];
}
