import type { APIRequestContext } from '@playwright/test';
import { z } from 'zod';
import { ApiResponse } from './ApiResponse';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type QueryParams = Record<string, string | number | boolean | undefined>;

export interface RequestOptions {
  readonly params?: QueryParams;
  readonly data?: unknown;
}

/** Schema for endpoints answering `204 No Content`. */
export const NoContentSchema = z.null();

/**
 * Base class of every resource client. Owns transport concerns only: URL building,
 * auth header, JSON encoding, and wrapping responses. No business logic, no assertions.
 */
export abstract class ApiClient {
  constructor(
    protected readonly request: APIRequestContext,
    protected readonly token?: string,
  ) {}

  protected async send<S extends z.ZodType>(
    method: HttpMethod,
    path: string,
    successSchema: S,
    options: RequestOptions = {},
  ): Promise<ApiResponse<S>> {
    const params = Object.fromEntries(
      Object.entries(options.params ?? {}).filter(
        (entry): entry is [string, string | number | boolean] => entry[1] !== undefined,
      ),
    );
    const response = await this.request.fetch(path, {
      method,
      params,
      ...(options.data !== undefined && { data: options.data }),
      headers: {
        Accept: 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      // Surface redirects instead of silently following them to an HTML page.
      maxRedirects: 0,
    });
    return new ApiResponse(`${method} ${path}`, response, successSchema);
  }
}
