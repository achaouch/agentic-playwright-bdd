import { z } from 'zod';

/**
 * Contract schemas are intentionally non-strict: the API may add fields without breaking
 * consumers, but every field we rely on must be present with the right type.
 */

/** ULID-like identifiers used by the Toolshop API (case varies between resources). */
export const IdSchema = z.string().regex(/^[0-9A-Za-z]{26}$/, 'expected a 26-char ULID');

// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- interfaces lack the implicit index signature z.ZodRawShape requires
type PaginatedShape<T extends z.ZodType> = {
  current_page: z.ZodNumber;
  data: z.ZodArray<T>;
  from: z.ZodNullable<z.ZodNumber>;
  to: z.ZodNullable<z.ZodNumber>;
  last_page: z.ZodNumber;
  per_page: z.ZodNumber;
  total: z.ZodNumber;
};

/** Laravel paginator envelope around a list of `item`. */
export const paginated = <T extends z.ZodType>(item: T): z.ZodObject<PaginatedShape<T>> =>
  z.object({
    current_page: z.number().int().positive(),
    data: z.array(item),
    from: z.number().int().nullable(),
    to: z.number().int().nullable(),
    last_page: z.number().int().nonnegative(),
    per_page: z.number().int().positive(),
    total: z.number().int().nonnegative(),
  });

/** `{ "message": "Requested item not found" }`, `{ "message": "Unauthorized" }`. */
export const MessageErrorSchema = z.object({ message: z.string().min(1) });

/** Login failures: `{ "error": "Unauthorized" }`. */
export const AuthErrorSchema = z.object({ error: z.string().min(1) });

/** Laravel validation errors (HTTP 422 / 409): field name → list of messages. */
export const ValidationErrorSchema = z.record(z.string(), z.array(z.string()).nonempty());

export type ValidationErrors = z.infer<typeof ValidationErrorSchema>;
