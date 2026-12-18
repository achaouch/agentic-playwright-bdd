import { randomUUID } from 'node:crypto';

/**
 * Short collision-resistant suffix for data that must be unique across parallel
 * workers and CI shards (emails, names). Independent from faker's seed on purpose.
 */
export function uniqueSuffix(): string {
  return randomUUID().replace(/-/g, '').slice(0, 12);
}
