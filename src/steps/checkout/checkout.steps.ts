import { expect } from '@playwright/test';
import { buildPaymentDetails } from '@data/factories/payment.factory';
import type { PaymentMethod } from '@data/static/catalog';
import { Then, When } from '@fixtures/index';
import { expectedTotal } from '../cart/cartExpectations';

When('they check out with their saved billing address', async ({ checkoutPage, session, ctx }) => {
  if (!session) throw new Error('Checkout requires a signed-in persona tag');
  ctx.set(
    'billingAddress',
    await checkoutPage.proceedWithSavedBillingAddress(session.savedAddress),
  );
});

When('they pay by {paymentMethod}', async ({ checkoutPage }, method: PaymentMethod) => {
  await checkoutPage.pay(method, buildPaymentDetails(method));
  await checkoutPage.confirmOrder();
});

Then('the order is confirmed with an invoice number', async ({ checkoutPage, ctx }) => {
  await expect(checkoutPage.confirmation).toContainText(/Your invoice number is INV-\d+/);
  ctx.set('invoiceNumber', await checkoutPage.invoiceNumber());
});

Then(
  'the invoice records the ordered products, total and billing address',
  async ({ api, session, ctx }) => {
    if (!session) throw new Error('Checking an invoice requires a signed-in persona tag');
    const customerApi = api.as(session.token);
    const number = ctx.get('invoiceNumber');

    const found = await (await customerApi.invoices.search(number)).data(200);
    const summary = found.data.find((invoice) => invoice.invoice_number === number);
    expect(summary, `invoice ${number} in the customer's invoices`).toBeDefined();
    const invoice = await (await customerApi.invoices.getById(summary?.id ?? '')).data(200);

    const lines = ctx.get('cartLines');
    expect(
      invoice.invoicelines.map(({ product_id, quantity, unit_price }) => ({
        product_id,
        quantity,
        unit_price,
      })),
    ).toEqual(
      expect.arrayContaining(
        lines.map((line) => ({
          product_id: line.productId,
          quantity: line.quantity,
          unit_price: line.unitPrice,
        })),
      ),
    );
    expect(invoice.invoicelines).toHaveLength(lines.length);
    expect(invoice.total).toBeCloseTo(expectedTotal(lines), 2);

    const billing = ctx.get('billingAddress');
    expect({
      street: invoice.billing_street,
      city: invoice.billing_city,
      postal_code: invoice.billing_postal_code,
      country: invoice.billing_country,
    }).toEqual({
      street: billing.street,
      city: billing.city,
      postal_code: billing.postal_code,
      country: billing.country,
    });
  },
);
