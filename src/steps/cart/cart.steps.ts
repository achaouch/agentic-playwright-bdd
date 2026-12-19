import { expect } from '@playwright/test';
import { Given, Then, When } from '@fixtures/index';
import { formatMoney } from '@utils/money';
import { expectAddition, expectedTotal, firstLine } from './cartExpectations';

// --- Preparing state -------------------------------------------------------------------

Given('the shopper views a product that is in stock', async ({ catalog, productPage, ctx }) => {
  const [product] = await catalog.purchasableProducts(1);
  if (!product) throw new Error('No purchasable product');
  await productPage.openProduct(product.id);
  ctx.set('product', product);
});

Given(
  "the shopper's/customer's cart holds {int} unit(s) of one product and {int} unit(s) of another",
  async ({ catalog, cartSeeder, ctx }, firstQuantity: number, secondQuantity: number) => {
    const [first, second] = await catalog.purchasableProducts(2);
    if (!first || !second) throw new Error('Not enough purchasable products');
    ctx.set(
      'cartLines',
      await cartSeeder.seed([
        { product: first, quantity: firstQuantity },
        { product: second, quantity: secondQuantity },
      ]),
    );
  },
);

Given(
  "the shopper's/customer's cart holds {int} unit(s) of an in-stock product",
  async ({ catalog, cartSeeder, ctx }, quantity: number) => {
    const [product] = await catalog.purchasableProducts(1);
    if (!product) throw new Error('No purchasable product');
    ctx.set('cartLines', await cartSeeder.seed([{ product, quantity }]));
  },
);

// --- Actions -----------------------------------------------------------------------------

When('they open the first product found', async ({ homePage, productPage, api, ctx }) => {
  await homePage.openFirstProduct();
  const productId = await productPage.productId();
  ctx.set('product', await (await api.products.getById(productId)).data(200));
});

When('they add {int} of it to their cart', async ({ productPage, ctx }, quantity: number) => {
  await productPage.addToCart(quantity);
  expectAddition(ctx, ctx.get('product'), quantity);
});

When('the shopper/they open(s) their cart', async ({ cartPage }) => {
  await cartPage.open();
});

When(
  'they change the quantity of the first line to {int}',
  async ({ cartPage, ctx }, quantity: number) => {
    const line = firstLine(ctx);
    await cartPage.line(line.name).changeQuantity(quantity);
    line.quantity = quantity;
  },
);

When('they remove the first line', async ({ cartPage, ctx }) => {
  const line = firstLine(ctx);
  await cartPage.line(line.name).remove();
  ctx.set('removedLine', line);
  ctx.set(
    'cartLines',
    ctx.get('cartLines').filter((other) => other !== line),
  );
});

// --- Outcomes ----------------------------------------------------------------------------

Then('they are notified that the product was added to the cart', async ({ productPage }) => {
  await expect(productPage.toast.message).toHaveText('Product added to shopping cart.');
});

Then('the cart badge shows {int} item(s)', async ({ header }, quantity: number) => {
  await header.expand();
  await expect(header.cartBadge).toHaveText(String(quantity));
});

Then('each cart line shows its quantity, unit price and line total', async ({ cartPage, ctx }) => {
  const lines = ctx.get('cartLines');
  await expect(cartPage.lines).toHaveCount(lines.length);
  for (const line of lines) {
    const row = cartPage.line(line.name);
    await expect(row.quantity).toHaveValue(String(line.quantity));
    await expect(row.lineTotal).toHaveText(formatMoney(line.unitPrice * line.quantity));
    expect(await row.unitPrice()).toBe(line.unitPrice);
  }
});

Then('the cart total is the sum of the line totals', async ({ cartPage, ctx }) => {
  await expect(cartPage.total).toHaveText(formatMoney(expectedTotal(ctx.get('cartLines'))));
});

Then(
  'the first line total is {int} times its unit price',
  async ({ cartPage, ctx }, quantity: number) => {
    const line = firstLine(ctx);
    await expect(cartPage.line(line.name).lineTotal).toHaveText(
      formatMoney(line.unitPrice * quantity),
    );
  },
);

Then('the removed product is no longer in the cart', async ({ cartPage, ctx }) => {
  await expect(cartPage.line(ctx.get('removedLine').name).root).toHaveCount(0);
  await expect(cartPage.lines).toHaveCount(ctx.get('cartLines').length);
});
