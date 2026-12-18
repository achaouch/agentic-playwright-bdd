import { z } from 'zod';
import { ApiClient } from '../ApiClient';
import type { ApiResponse } from '../ApiResponse';
import { BrandSchema, CategorySchema, CategoryTreeSchema } from '../schemas';

const BrandListSchema = z.array(BrandSchema);
const CategoryListSchema = z.array(CategorySchema);

/** Catalog reference data: `/brands` and `/categories`. */
export class CatalogClient extends ApiClient {
  /** `GET /brands` — all brands. */
  async brands(): Promise<ApiResponse<typeof BrandListSchema>> {
    return this.send('GET', '/brands', BrandListSchema);
  }

  /** `GET /categories` — flat list of categories. */
  async categories(): Promise<ApiResponse<typeof CategoryListSchema>> {
    return this.send('GET', '/categories', CategoryListSchema);
  }

  /** `GET /categories/tree` — categories with their sub-categories. */
  async categoryTree(): Promise<ApiResponse<typeof CategoryTreeSchema>> {
    return this.send('GET', '/categories/tree', CategoryTreeSchema);
  }
}
