import type { PaymentMethod } from '../static/catalog';
import { faker } from '../faker';

/** Details the checkout asks for, keyed by the `data-test` of each payment field. */
export type PaymentDetails = Readonly<Record<string, string>>;

/** Letters and spaces only: the payment API rejects digits and symbols in names. */
const lettersOnly = (text: string): string => text.replace(/[^A-Za-z ]/g, '').trim();

/** A card expiry date in the future, formatted `MM/YYYY`. */
function futureExpiry(): string {
  const date = faker.date.future({ years: 4 });
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getFullYear())}`;
}

/** `1234567812345678` → `1234-5678-1234-5678`. */
const groupByFour = (digits: string): string => (digits.match(/.{1,4}/g) ?? []).join('-');

const BUILDERS: Record<PaymentMethod, () => PaymentDetails> = {
  'Cash on Delivery': () => ({}),
  'Bank Transfer': () => ({
    bank_name: faker.helpers.arrayElement(['Rabobank', 'ING Bank', 'Deutsche Bank', 'BNP Paribas']),
    account_name: lettersOnly(faker.person.fullName()),
    account_number: faker.string.numeric(10),
  }),
  'Credit Card': () => ({
    credit_card_number: groupByFour(faker.string.numeric(16)),
    expiration_date: futureExpiry(),
    cvv: faker.string.numeric(3),
    card_holder_name: lettersOnly(faker.person.fullName()),
  }),
  'Buy Now Pay Later': () => ({
    monthly_installments: faker.helpers.arrayElement(['3', '6', '9', '12']),
  }),
  'Gift Card': () => ({
    gift_card_number: faker.string.alphanumeric({ length: 16, casing: 'upper' }),
    validation_code: faker.string.numeric(4),
  }),
};

/** Builds valid payment details for the given payment method. */
export function buildPaymentDetails(method: PaymentMethod): PaymentDetails {
  return BUILDERS[method]();
}
