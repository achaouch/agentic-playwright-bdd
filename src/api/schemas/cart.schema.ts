import { z } from 'zod';
import { IdSchema } from './common.schema';
import { ProductSummarySchema } from './product.schema';

export const CreatedCartSchema = z.object({ id: IdSchema });

export const CartItemSchema = z.object({
  id: IdSchema,
  quantity: z.number().int().positive(),
  discount_percentage: z.number().nullable(),
  cart_id: IdSchema,
  product_id: IdSchema,
  product: ProductSummarySchema,
});

export const CartSchema = z.object({
  id: IdSchema,
  additional_discount_percentage: z.number().nullable(),
  cart_items: z.array(CartItemSchema),
});

export const CartMutationSchema = z.object({ result: z.string().min(1) });

export type Cart = z.infer<typeof CartSchema>;
export type CartItem = z.infer<typeof CartItemSchema>;
