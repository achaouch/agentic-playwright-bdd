import type { Locator, Page } from '@playwright/test';
import { AddressForm } from '@components/AddressForm';
import type { Address } from '@data/factories/address.factory';
import type { PaymentDetails } from '@data/factories/payment.factory';
import type { PaymentMethod } from '@data/static/catalog';
import { BasePage } from './BasePage';

/** Payment fields rendered as dropdowns rather than text inputs. */
const SELECT_FIELDS = new Set(['monthly_installments']);

/**
 * Checkout wizard after the cart (`/checkout`): sign-in confirmation, billing address,
 * payment and order confirmation. The cart step itself is modelled by `CartPage`.
 */
export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout';

  private readonly cartProceed: Locator;
  private readonly signedInProceed: Locator;
  private readonly billingProceed: Locator;
  private readonly paymentMethod: Locator;
  private readonly paymentButton: Locator;
  private readonly paymentSuccess: Locator;
  private readonly confirmationMessage: Locator;
  private readonly billingAddress: AddressForm;

  constructor(page: Page) {
    super(page);
    this.cartProceed = page.getByTestId('proceed-1');
    this.signedInProceed = page.getByTestId('proceed-2');
    this.billingProceed = page.getByTestId('proceed-3');
    this.paymentMethod = page.getByTestId('payment-method');
    // Same button: labelled "Check payment", then "Confirm" once the payment is accepted.
    this.paymentButton = page.getByTestId('finish');
    this.paymentSuccess = page.getByTestId('payment-success-message');
    this.confirmationMessage = page.getByText(/Thanks for your order!/);
    this.billingAddress = new AddressForm(page);
  }

  /** "Thanks for your order! Your invoice number is …", exposed for assertions. */
  get confirmation(): Locator {
    return this.confirmationMessage;
  }

  /**
   * Opens the checkout of a signed-in customer and walks to the billing step, keeping the
   * address pre-filled from their profile and autocompleted by the app; fields the
   * autocompletion left empty are completed from `savedAddress`, as a customer would.
   * @returns the billing address as displayed when the customer confirmed it.
   */
  async proceedWithSavedBillingAddress(savedAddress: Address): Promise<Address> {
    // The saved address is patched into the form on load, which triggers the lookup.
    await this.billingAddress.afterAutocomplete(async () => {
      await this.page.goto(this.path);
    });
    await this.cartProceed.click();
    await this.signedInProceed.click();
    await this.billingAddress.completeMissing(savedAddress);
    const address = await this.billingAddress.values();
    await this.billingProceed.click();
    return address;
  }

  /** Chooses a payment method, fills its details and has the payment checked. */
  async pay(method: PaymentMethod, details: PaymentDetails): Promise<void> {
    await this.paymentMethod.selectOption({ label: method });
    for (const [field, value] of Object.entries(details)) {
      const input = this.page.getByTestId(field);
      if (SELECT_FIELDS.has(field)) {
        await input.selectOption(value);
      } else {
        await input.fill(value);
      }
    }
    await this.paymentButton.click();
    await this.paymentSuccess.waitFor();
  }

  /** Places the order once the payment has been accepted. */
  async confirmOrder(): Promise<void> {
    await this.paymentButton.click();
    await this.confirmationMessage.waitFor();
  }

  /** Invoice number shown on the order confirmation. */
  async invoiceNumber(): Promise<string> {
    const text = await this.confirmationMessage.innerText();
    const match = /INV-\d+/.exec(text);
    if (!match) throw new Error(`No invoice number in confirmation: "${text}"`);
    return match[0];
  }
}
