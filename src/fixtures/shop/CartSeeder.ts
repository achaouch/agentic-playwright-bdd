import type { BrowserContext } from '@playwright/test';
import type { Product } from '@api/schemas';
import type { ToolshopApi } from '@api/ToolshopApi';

/** What a scenario expects one cart line to be. */
export interface CartLine {
  readonly productId: string;
  readonly name: string;
  readonly unitPrice: number;
  quantity: number;
}

/** sessionStorage keys under which the SPA keeps the current cart. */
const CART_ID_KEY = 'cart_id';
const CART_QUANTITY_KEY = 'cart_quantity';

/**
 * Prepares carts through the API and hands them to the browser.
 *
 * The SPA identifies the cart by an id in `sessionStorage`, which `storageState` does not
 * capture: an init script plants it before the app boots. It only writes when no cart is
 * known yet, so changes the app makes later in the scenario are not overwritten on reload.
 */
export class CartSeeder {
  constructor(
    private readonly api: ToolshopApi,
    private readonly context: BrowserContext,
  ) {}

  /**
   * Creates a cart holding the given products and makes it the browser's current cart.
   * Must run before the first navigation of the scenario.
   */
  async seed(items: readonly { product: Product; quantity: number }[]): Promise<CartLine[]> {
    const { id: cartId } = await (await this.api.carts.create()).data(201);
    for (const { product, quantity } of items) {
      await (await this.api.carts.addItem(cartId, product.id, quantity)).ensureStatus(200);
    }

    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    await this.context.addInitScript(
      ({ keys, id, quantity }) => {
        if (window.sessionStorage.getItem(keys.id) === null) {
          window.sessionStorage.setItem(keys.id, id);
          window.sessionStorage.setItem(keys.quantity, quantity);
        }
      },
      {
        keys: { id: CART_ID_KEY, quantity: CART_QUANTITY_KEY },
        id: cartId,
        quantity: String(totalQuantity),
      },
    );

    return items.map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      quantity,
    }));
  }
}
