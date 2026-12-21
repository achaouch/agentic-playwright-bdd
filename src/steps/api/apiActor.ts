import { z } from 'zod';
import type { ApiResponse } from '@api/ApiResponse';
import type { ToolshopApi } from '@api/ToolshopApi';
import type { Session } from '@fixtures/index';
import type { ManagedProducts } from '@fixtures/shop/ManagedProducts';

/**
 * The API as the scenario's persona (`@as-admin`, `@as-customer`, ...) sees it.
 * @throws when the scenario carries no persona tag — a feature wiring error.
 */
export function apiAsPersona(api: ToolshopApi, session: Session | undefined): ToolshopApi {
  if (session === undefined) {
    throw new Error('This step acts as a signed-in user: tag the scenario with a persona (@as-*).');
  }
  return api.as(session.token);
}

const CreatedIdSchema = z.object({ id: z.string() });

/**
 * Hands a product created by the request under test over to cleanup, whatever the
 * expectation of the scenario: a defect accepting an invalid product must not leave it
 * behind on the shared demo.
 */
export async function trackCreatedProduct(
  response: ApiResponse<z.ZodType>,
  managedProducts: ManagedProducts,
): Promise<void> {
  if (response.status === 201) {
    managedProducts.track((await response.parse(CreatedIdSchema)).id);
  }
}
