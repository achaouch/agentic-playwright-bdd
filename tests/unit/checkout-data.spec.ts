import { expect, test } from '@playwright/test';
import { buildPaymentDetails, PAYMENT_METHOD_LABELS } from '@data/index';
import { formatMoney } from '@utils/money';

test.describe('utils: money formatting', () => {
  test('formats amounts the way the shop displays them', () => {
    expect(formatMoney(42.5)).toBe('$42.50');
    expect(formatMoney(14.15 * 3)).toBe('$42.45');
    expect(formatMoney(0)).toBe('$0.00');
  });
});

test.describe('data: payment details', () => {
  test('provides details for every payment method offered at checkout', () => {
    for (const method of PAYMENT_METHOD_LABELS) {
      expect(() => buildPaymentDetails(method)).not.toThrow();
    }
    expect(buildPaymentDetails('Cash on Delivery')).toEqual({});
  });

  test('honours the formats validated by the payment API', () => {
    for (let i = 0; i < 50; i++) {
      const bank = buildPaymentDetails('Bank Transfer');
      expect(bank.bank_name).toMatch(/^[A-Za-z ]+$/);
      expect(bank.account_name).toMatch(/^[A-Za-z ]+$/);
      expect(bank.account_number).toMatch(/^\d{10}$/);

      const card = buildPaymentDetails('Credit Card');
      expect(card.credit_card_number).toMatch(/^\d{4}-\d{4}-\d{4}-\d{4}$/);
      expect(card.cvv).toMatch(/^\d{3}$/);
      const [month, year] = (card.expiration_date ?? '').split('/').map(Number);
      expect(new Date(year ?? 0, month ?? 0, 1).getTime()).toBeGreaterThan(Date.now());
    }
  });
});
