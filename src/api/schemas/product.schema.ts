import { z } from 'zod';
import { IdSchema, paginated } from './common.schema';

export const BrandSchema = z.object({
  id: IdSchema,
  name: z.string().min(1),
  slug: z.string().min(1).optional(),
});

export const CategorySchema = z.object({
  id: IdSchema,
  name: z.string().min(1),
  slug: z.string().min(1),
  parent_id: IdSchema.nullable(),
});

/** Recursive category tree returned by `GET /categories/tree`. */
export const CategoryNodeSchema = CategorySchema.extend({
  get sub_categories(): z.ZodArray<typeof CategoryNodeSchema> {
    return z.array(CategoryNodeSchema);
  },
});

export const CategoryTreeSchema = z.array(CategoryNodeSchema);

export const ProductImageSchema = z.object({
  id: IdSchema,
  file_name: z.string().min(1),
  title: z.string(),
});

/** Fields shared by every product representation (list, detail, cart line). */
export const ProductSummarySchema = z.object({
  id: IdSchema,
  name: z.string().min(1),
  price: z.number().positive(),
  is_location_offer: z.boolean(),
  is_rental: z.boolean(),
  in_stock: z.boolean(),
  is_eco_friendly: z.boolean(),
  co2_rating: z.enum(['A', 'B', 'C', 'D', 'E']),
});

export const ProductSchema = ProductSummarySchema.extend({
  description: z.string(),
  product_image: ProductImageSchema,
  // Embedded category: the detail endpoint returns id/name/slug/parent_id, the list
  // endpoint omits parent_id and the search endpoint omits slug as well.
  category: CategorySchema.pick({ id: true, name: true }).extend({
    slug: z.string().min(1).optional(),
    parent_id: IdSchema.nullable().optional(),
  }),
  brand: BrandSchema,
});

export const ProductPageSchema = paginated(ProductSchema);

/**
 * Body of `POST /products` and `PUT /products/{id}` (all fields required on creation).
 * Kept as a plain type: invalid bodies are deliberately sent by negative scenarios.
 */
export interface ProductInput {
  name: string;
  description: string;
  price: number;
  category_id: string;
  brand_id: string;
  product_image_id: string;
  is_location_offer: boolean;
  is_rental: boolean;
  co2_rating: 'A' | 'B' | 'C' | 'D' | 'E';
}

/**
 * Product as answered by `POST /products`. Unlike the read endpoints, the stock is not
 * known yet (`in_stock: null`) and the id comes back in lower case. See KI-008.
 */
export const CreatedProductSchema = ProductSchema.extend({
  in_stock: z.boolean().nullable(),
});

export const ProductImageListSchema = z.array(ProductImageSchema);

export type Brand = z.infer<typeof BrandSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type CategoryNode = z.infer<typeof CategoryNodeSchema>;
export type ProductSummary = z.infer<typeof ProductSummarySchema>;
export type Product = z.infer<typeof ProductSchema>;
export type ProductPage = z.infer<typeof ProductPageSchema>;
export type CreatedProduct = z.infer<typeof CreatedProductSchema>;
export type ProductImage = z.infer<typeof ProductImageSchema>;
