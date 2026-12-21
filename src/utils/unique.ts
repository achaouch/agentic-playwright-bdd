import { randomUUID } from 'node:crypto';

/**
 * Short collision-resistant suffix for data that must be unique across parallel
 * workers and CI shards (emails, names). Independent from faker's seed on purpose.
 */
export function uniqueSuffix(): string {
  return randomUUID().replace(/-/g, '').slice(0, 12);
}

/**
 * A valid ULID that no resource can have: its timestamp part is the Unix epoch, long before
 * any record of the demo was created. Used to request missing resources.
 */
export function nonexistentId(): string {
  // Upper-case hexadecimal digits all belong to the Crockford base32 alphabet of ULIDs.
  return `${'0'.repeat(10)}${randomUUID().replace(/-/g, '').toUpperCase().slice(0, 16)}`;
}
