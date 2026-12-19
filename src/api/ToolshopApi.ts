import type { APIRequestContext } from '@playwright/test';
import { CartsClient } from './clients/CartsClient';
import { CatalogClient } from './clients/CatalogClient';
import { InvoicesClient } from './clients/InvoicesClient';
import { ProductsClient } from './clients/ProductsClient';
import { UsersClient } from './clients/UsersClient';

/**
 * Entry point to the Toolshop API. Anonymous by default; {@link as} returns
 * a copy whose calls carry a bearer token.
 */
export class ToolshopApi {
  readonly users: UsersClient;
  readonly products: ProductsClient;
  readonly carts: CartsClient;
  readonly catalog: CatalogClient;
  readonly invoices: InvoicesClient;

  constructor(
    private readonly request: APIRequestContext,
    token?: string,
  ) {
    this.users = new UsersClient(request, token);
    this.products = new ProductsClient(request, token);
    this.carts = new CartsClient(request, token);
    this.catalog = new CatalogClient(request, token);
    this.invoices = new InvoicesClient(request, token);
  }

  /** Returns an API facade authenticated with the given JWT. */
  as(token: string): ToolshopApi {
    return new ToolshopApi(this.request, token);
  }
}
