import { ApiClient, NoContentSchema } from '../ApiClient';
import type { ApiResponse } from '../ApiResponse';
import {
  CreatedProductSchema,
  ProductPageSchema,
  ProductSchema,
  SuccessFlagSchema,
  type ProductInput,
} from '../schemas';

export type ProductSortField = 'name' | 'price';

export interface ProductQuery {
  readonly page?: number;
  readonly sort?: `${ProductSortField},${'asc' | 'desc'}`;
  readonly byCategory?: string;
  readonly byBrand?: string;
  readonly isRental?: boolean;
  /** Inclusive price range, sent as `between=price,min,max`. */
  readonly priceRange?: readonly [min: number, max: number];
}

/** `/products` endpoints: catalog browsing and, for administrators, catalog management. */
export class ProductsClient extends ApiClient {
  /** `GET /products` — paginated, filterable, sortable catalog. */
  async list(query: ProductQuery = {}): Promise<ApiResponse<typeof ProductPageSchema>> {
    return this.send('GET', '/products', ProductPageSchema, {
      params: {
        page: query.page,
        sort: query.sort,
        by_category: query.byCategory,
        by_brand: query.byBrand,
        is_rental: query.isRental,
        between:
          query.priceRange && `price,${String(query.priceRange[0])},${String(query.priceRange[1])}`,
      },
    });
  }

  /** `GET /products/search?q=` — full-text search. */
  async search(text: string, page?: number): Promise<ApiResponse<typeof ProductPageSchema>> {
    return this.send('GET', '/products/search', ProductPageSchema, { params: { q: text, page } });
  }

  /** `GET /products/{id}` — product detail. */
  async getById(productId: string): Promise<ApiResponse<typeof ProductSchema>> {
    return this.send('GET', `/products/${encodeURIComponent(productId)}`, ProductSchema);
  }

  /**
   * `POST /products` — publishes a product. Success: 201.
   * Accepts any body so that negative scenarios can send invalid ones.
   */
  async create(
    product: ProductInput | Record<string, unknown>,
  ): Promise<ApiResponse<typeof CreatedProductSchema>> {
    return this.send('POST', '/products', CreatedProductSchema, { data: product });
  }

  /** `PUT /products/{id}` — changes the given fields of a product. Success: 200. */
  async update(
    productId: string,
    changes: Partial<ProductInput> | Record<string, unknown>,
  ): Promise<ApiResponse<typeof SuccessFlagSchema>> {
    return this.send('PUT', `/products/${encodeURIComponent(productId)}`, SuccessFlagSchema, {
      data: changes,
    });
  }

  /** `DELETE /products/{id}` — withdraws a product. Success: 204. */
  async delete(productId: string): Promise<ApiResponse<typeof NoContentSchema>> {
    return this.send('DELETE', `/products/${encodeURIComponent(productId)}`, NoContentSchema);
  }
}
