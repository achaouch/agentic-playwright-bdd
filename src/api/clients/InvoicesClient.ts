import { ApiClient } from '../ApiClient';
import type { ApiResponse } from '../ApiResponse';
import { InvoicePageSchema, InvoiceSchema } from '../schemas';

/** `/invoices` endpoints. Every call requires a token and only sees the owner's invoices. */
export class InvoicesClient extends ApiClient {
  /** `GET /invoices` — paginated invoices of the token owner. */
  async list(page = 1): Promise<ApiResponse<typeof InvoicePageSchema>> {
    return this.send('GET', '/invoices', InvoicePageSchema, { params: { page } });
  }

  /** `GET /invoices/search?q=` — e.g. by invoice number. */
  async search(text: string): Promise<ApiResponse<typeof InvoicePageSchema>> {
    return this.send('GET', '/invoices/search', InvoicePageSchema, { params: { q: text } });
  }

  /** `GET /invoices/{id}` — invoice detail with its lines. */
  async getById(invoiceId: string): Promise<ApiResponse<typeof InvoiceSchema>> {
    return this.send('GET', `/invoices/${encodeURIComponent(invoiceId)}`, InvoiceSchema);
  }
}
