import type { APIResponse } from '@playwright/test';
import { z } from 'zod';

/** Raised when an API call does not return the status the caller relies on. */
export class UnexpectedStatusError extends Error {
  constructor(
    readonly request: string,
    readonly status: number,
    readonly expected: string,
    readonly responseBody: string,
  ) {
    super(
      `${request} returned HTTP ${status}, expected ${expected}.\n` +
        `Response body: ${responseBody.slice(0, 500)}`,
    );
    this.name = 'UnexpectedStatusError';
  }
}

/** Raised when a response body does not honour its contract (zod schema). */
export class ContractViolationError extends Error {
  constructor(
    readonly request: string,
    readonly issues: string,
  ) {
    super(`${request} violates its response contract:\n${issues}`);
    this.name = 'ContractViolationError';
  }
}

/**
 * Typed wrapper around a Playwright {@link APIResponse}.
 *
 * `TSuccess` is the schema of the success body: {@link data} checks the status and validates
 * the body against it. Negative tests read {@link status} and {@link parse} an error schema.
 */
export class ApiResponse<TSuccess extends z.ZodType> {
  constructor(
    /** Human-readable request description, e.g. `GET /products/123`. */
    readonly request: string,
    private readonly raw: APIResponse,
    private readonly successSchema: TSuccess,
  ) {}

  /** HTTP status code. */
  get status(): number {
    return this.raw.status();
  }

  /** Response headers (lower-cased names). */
  get headers(): Record<string, string> {
    return this.raw.headers();
  }

  /** Raw body: parsed JSON when possible, text otherwise, `null` when empty. */
  async body(): Promise<unknown> {
    const text = await this.raw.text();
    if (text === '') return null;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  /** Validates the body against any schema (typically an error contract). */
  async parse<S extends z.ZodType>(schema: S): Promise<z.output<S>> {
    const result = schema.safeParse(await this.body());
    if (!result.success) {
      throw new ContractViolationError(this.request, z.prettifyError(result.error));
    }
    return result.data;
  }

  /**
   * Returns the validated success body.
   * @param expectedStatus exact status to require; any 2xx when omitted.
   * @throws UnexpectedStatusError on another status, ContractViolationError on a bad body.
   */
  async data(expectedStatus?: number): Promise<z.output<TSuccess>> {
    await this.ensureStatus(expectedStatus);
    return this.parse(this.successSchema);
  }

  /**
   * Checks the status without reading the body (for 204 No Content endpoints).
   * @param expectedStatus exact status to require; any 2xx when omitted.
   */
  async ensureStatus(expectedStatus?: number): Promise<void> {
    const matches = expectedStatus === undefined ? this.raw.ok() : this.status === expectedStatus;
    if (!matches) {
      throw new UnexpectedStatusError(
        this.request,
        this.status,
        expectedStatus === undefined ? '2xx' : String(expectedStatus),
        await this.raw.text(),
      );
    }
  }
}
