import { expect } from '@playwright/test';
import { CreatedProductSchema, SuccessFlagSchema } from '@api/schemas';
import { Given, Then, When } from '@fixtures/index';
import { nonexistentId } from '@utils/unique';
import { apiAsPersona, trackCreatedProduct } from './apiActor';

Given('a product has been published', async ({ managedProducts, ctx }) => {
  ctx.set('publishedProduct', await managedProducts.publish());
});

When(
  'the administrator publishes a new product',
  async ({ api, session, managedProducts, ctx }) => {
    const draft = await managedProducts.draft();
    ctx.set('productDraft', draft);
    const response = await apiAsPersona(api, session).products.create(draft);
    await trackCreatedProduct(response, managedProducts);
    ctx.set('lastResponse', response);
  },
);

When('an anonymous client publishes a new product', async ({ api, managedProducts, ctx }) => {
  const response = await api.products.create(await managedProducts.draft());
  await trackCreatedProduct(response, managedProducts);
  ctx.set('lastResponse', response);
});

When(
  'the administrator publishes a product without any details',
  async ({ api, session, managedProducts, ctx }) => {
    const response = await apiAsPersona(api, session).products.create({});
    await trackCreatedProduct(response, managedProducts);
    ctx.set('lastResponse', response);
  },
);

When(
  'the administrator publishes a product priced {string}',
  async ({ api, session, managedProducts, ctx }, price: string) => {
    // Sent as typed in the scenario: a number when it reads as one, raw text otherwise.
    const submittedPrice = Number.isNaN(Number(price)) ? price : Number(price);
    const draft = { ...(await managedProducts.draft()), price: submittedPrice };
    const response = await apiAsPersona(api, session).products.create(draft);
    await trackCreatedProduct(response, managedProducts);
    ctx.set('lastResponse', response);
  },
);

When(
  'the administrator publishes a product in a category that does not exist',
  async ({ api, session, managedProducts, ctx }) => {
    const draft = await managedProducts.draft({ category_id: nonexistentId() });
    const response = await apiAsPersona(api, session).products.create(draft);
    await trackCreatedProduct(response, managedProducts);
    ctx.set('lastResponse', response);
  },
);

When(
  'the administrator changes its price to {float}',
  async ({ api, session, ctx }, price: number) => {
    const { id } = ctx.get('publishedProduct');
    ctx.set('lastResponse', await apiAsPersona(api, session).products.update(id, { price }));
  },
);

When('an anonymous client changes its price to {float}', async ({ api, ctx }, price: number) => {
  const { id } = ctx.get('publishedProduct');
  ctx.set('lastResponse', await api.products.update(id, { price }));
});

When('the administrator deletes it', async ({ api, session, managedProducts, ctx }) => {
  const { id } = ctx.get('publishedProduct');
  const response = await apiAsPersona(api, session).products.delete(id);
  if (response.status === 204) managedProducts.forget(id);
  ctx.set('lastResponse', response);
});

When('the customer tries to delete it', async ({ api, session, ctx }) => {
  const { id } = ctx.get('publishedProduct');
  ctx.set('lastResponse', await apiAsPersona(api, session).products.delete(id));
});

When('the administrator deletes a product that does not exist', async ({ api, session, ctx }) => {
  ctx.set('lastResponse', await apiAsPersona(api, session).products.delete(nonexistentId()));
});

When('a client requests a product that does not exist', async ({ api, ctx }) => {
  ctx.set('lastResponse', await api.products.getById(nonexistentId()));
});

Then('the product is created as submitted', async ({ ctx }) => {
  const response = ctx.get('lastResponse');
  expect(response.status, `${response.request} answer`).toBe(201);
  const created = await response.parse(CreatedProductSchema);
  const draft = ctx.get('productDraft');
  expect(created).toMatchObject({
    name: draft.name,
    description: draft.description,
    price: draft.price,
    is_rental: draft.is_rental,
    is_location_offer: draft.is_location_offer,
    co2_rating: draft.co2_rating,
    category: { id: draft.category_id },
    brand: { id: draft.brand_id },
    product_image: { id: draft.product_image_id },
  });
  ctx.set('publishedProduct', created);
});

Then('the product can be retrieved by its id', async ({ api, ctx }) => {
  const { id, name } = ctx.get('publishedProduct');
  const product = await (await api.products.getById(id)).data(200);
  expect(product.name).toBe(name);
});

Then('the product is retrieved with a price of {float}', async ({ api, ctx }, price: number) => {
  const update = ctx.get('lastResponse');
  expect(update.status, `${update.request} answer`).toBe(200);
  await update.parse(SuccessFlagSchema);

  const product = await (await api.products.getById(ctx.get('publishedProduct').id)).data(200);
  expect(product.price).toBe(price);
});

Then('the product can no longer be retrieved', async ({ api, ctx }) => {
  const response = await api.products.getById(ctx.get('publishedProduct').id);
  expect(response.status, `${response.request} answer`).toBe(404);
});
