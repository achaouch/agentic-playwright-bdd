import { expect } from '@playwright/test';
import { CartMutationSchema } from '@api/schemas';
import { Given, Then, When } from '@fixtures/index';
import { nonexistentId } from '@utils/unique';

/*
 * Carts are anonymous resources: any client holding the id can change them, so these
 * scenarios need no persona. Products come from the catalog oracle (in stock, buyable).
 */

Given('a client has created an empty cart', async ({ api, ctx }) => {
  const { id } = await (await api.carts.create()).data(201);
  ctx.set('cartId', id);
});

Given(
  'the cart holds {int} units of a product',
  async ({ api, catalog, ctx }, quantity: number) => {
    const product = await catalog.purchasableProduct();
    await (await api.carts.addItem(ctx.get('cartId'), product.id, quantity)).ensureStatus(200);
    ctx.set('product', product);
    ctx.set('expectedQuantity', quantity);
  },
);

When(
  'the client adds {int} unit(s) of a product to the cart',
  async ({ api, catalog, ctx }, quantity: number) => {
    const product = await catalog.purchasableProduct();
    ctx.set('product', product);
    ctx.set('expectedQuantity', quantity);
    ctx.set('lastResponse', await api.carts.addItem(ctx.get('cartId'), product.id, quantity));
  },
);

When(
  'the client adds {int} more unit(s) of that product',
  async ({ api, ctx }, quantity: number) => {
    ctx.set('expectedQuantity', ctx.get('expectedQuantity') + quantity);
    ctx.set(
      'lastResponse',
      await api.carts.addItem(ctx.get('cartId'), ctx.get('product').id, quantity),
    );
  },
);

When(
  'the client sets the quantity of that product to {int}',
  async ({ api, ctx }, quantity: number) => {
    ctx.set('expectedQuantity', quantity);
    ctx.set(
      'lastResponse',
      await api.carts.updateQuantity(ctx.get('cartId'), ctx.get('product').id, quantity),
    );
  },
);

When('the client removes that product from the cart', async ({ api, ctx }) => {
  ctx.set('lastResponse', await api.carts.removeItem(ctx.get('cartId'), ctx.get('product').id));
});

When('the client deletes the cart', async ({ api, ctx }) => {
  ctx.set('lastResponse', await api.carts.delete(ctx.get('cartId')));
});

When('the client adds a product that does not exist to the cart', async ({ api, ctx }) => {
  ctx.set('lastResponse', await api.carts.addItem(ctx.get('cartId'), nonexistentId(), 1));
});

When('a client requests a cart that does not exist', async ({ api, ctx }) => {
  ctx.set('lastResponse', await api.carts.get(nonexistentId()));
});

Then(
  'the cart holds {int} units of that product at its catalog price',
  async ({ api, ctx }, quantity: number) => {
    const change = ctx.get('lastResponse');
    expect(change.status, `${change.request} answer`).toBe(200);
    await change.parse(CartMutationSchema);

    const product = ctx.get('product');
    const cart = await (await api.carts.get(ctx.get('cartId'))).data(200);
    expect(cart.cart_items).toHaveLength(1);
    expect(cart.cart_items[0]).toMatchObject({
      product_id: product.id,
      quantity,
      product: { name: product.name, price: product.price },
    });
    expect(quantity, 'quantity tracked by the scenario').toBe(ctx.get('expectedQuantity'));
  },
);

Then('the cart is empty', async ({ api, ctx }) => {
  const cart = await (await api.carts.get(ctx.get('cartId'))).data(200);
  expect(cart.cart_items).toEqual([]);
});

Then('the cart can no longer be retrieved', async ({ api, ctx }) => {
  const response = await api.carts.get(ctx.get('cartId'));
  expect(response.status, `${response.request} answer`).toBe(404);
});
