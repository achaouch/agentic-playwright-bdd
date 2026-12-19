import { z } from 'zod';
import { IdSchema, paginated } from './common.schema';

export const InvoiceLineSchema = z.object({
  id: IdSchema,
  invoice_id: IdSchema,
  product_id: IdSchema,
  unit_price: z.number().positive(),
  quantity: z.number().int().positive(),
  discount_percentage: z.number().nullable(),
});

const invoiceFields = {
  id: IdSchema,
  user_id: IdSchema,
  invoice_number: z.string().regex(/^INV-\d+$/),
  invoice_date: z.string().min(1),
  billing_street: z.string(),
  billing_city: z.string(),
  billing_state: z.string().nullable(),
  billing_country: z.string(),
  billing_postal_code: z.string().nullable(),
  total: z.number().nonnegative(),
  status: z.string().min(1),
};

/** Invoice as listed (`GET /invoices`, `GET /invoices/search`). */
export const InvoiceSummarySchema = z.object(invoiceFields);

/** Invoice detail (`GET /invoices/{id}`), with its lines. */
export const InvoiceSchema = z.object({
  ...invoiceFields,
  invoicelines: z.array(InvoiceLineSchema).nonempty(),
});

export const InvoicePageSchema = paginated(InvoiceSummarySchema);

export type InvoiceSummary = z.infer<typeof InvoiceSummarySchema>;
export type Invoice = z.infer<typeof InvoiceSchema>;
