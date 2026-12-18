import { ApiClient, NoContentSchema } from '../ApiClient';
import type { ApiResponse } from '../ApiResponse';
import { CartMutationSchema, CartSchema, CreatedCartSchema } from '../schemas';

/** `/carts` endpoints. Carts are anonymous resources identified by their id. */
export class CartsClient extends ApiClient {
  /** `POST /carts` — creates an empty cart. Success: 201. */
  async create(): Promise<ApiResponse<typeof CreatedCartSchema>> {
    return this.send('POST', '/carts', CreatedCartSchema);
  }

  /** `GET /carts/{id}` — cart with its lines. */
  async get(cartId: string): Promise<ApiResponse<typeof CartSchema>> {
    return this.send('GET', `/carts/${encodeURIComponent(cartId)}`, CartSchema);
  }

  /** `POST /carts/{id}` — adds a product, or increases its quantity if already present. */
  async addItem(
    cartId: string,
    productId: string,
    quantity: number,
  ): Promise<ApiResponse<typeof CartMutationSchema>> {
    return this.send('POST', `/carts/${encodeURIComponent(cartId)}`, CartMutationSchema, {
      data: { product_id: productId, quantity },
    });
  }

  /** `PUT /carts/{id}/product/quantity` — sets the quantity of a line. */
  async updateQuantity(
    cartId: string,
    productId: string,
    quantity: number,
  ): Promise<ApiResponse<typeof CartMutationSchema>> {
    return this.send(
      'PUT',
      `/carts/${encodeURIComponent(cartId)}/product/quantity`,
      CartMutationSchema,
      { data: { product_id: productId, quantity } },
    );
  }

  /** `DELETE /carts/{id}/product/{productId}` — removes a line. Success: 204. */
  async removeItem(
    cartId: string,
    productId: string,
  ): Promise<ApiResponse<typeof NoContentSchema>> {
    return this.send(
      'DELETE',
      `/carts/${encodeURIComponent(cartId)}/product/${encodeURIComponent(productId)}`,
      NoContentSchema,
    );
  }

  /** `DELETE /carts/{id}` — deletes the cart. Success: 204. */
  async delete(cartId: string): Promise<ApiResponse<typeof NoContentSchema>> {
    return this.send('DELETE', `/carts/${encodeURIComponent(cartId)}`, NoContentSchema);
  }
}
