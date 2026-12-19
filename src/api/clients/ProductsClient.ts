import { ApiClient } from '../ApiClient';
import type { ApiResponse } from '../ApiResponse';
import { ProductPageSchema, ProductSchema } from '../schemas';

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

/** `/products` endpoints (read side — catalog browsing). */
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
}
