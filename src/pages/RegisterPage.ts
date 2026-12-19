import type { Locator, Page } from '@playwright/test';
import { AddressForm } from '@components/AddressForm';
import type { CustomerData } from '@data/factories/user.factory';
import { BasePage } from './BasePage';

/** Customer registration form (`/auth/register`). */
export class RegisterPage extends BasePage {
  protected readonly path = '/auth/register';

  private readonly firstName: Locator;
  private readonly lastName: Locator;
  private readonly dateOfBirth: Locator;
  private readonly phone: Locator;
  private readonly email: Locator;
  private readonly password: Locator;
  private readonly submitButton: Locator;
  private readonly errorMessages: Locator;
  private readonly address: AddressForm;

  constructor(page: Page) {
    super(page);
    const form = page.getByTestId('register-form');
    this.firstName = form.getByTestId('first-name');
    this.lastName = form.getByTestId('last-name');
    this.dateOfBirth = form.getByTestId('dob');
    this.phone = form.getByTestId('phone');
    this.email = form.getByTestId('email');
    this.password = form.getByTestId('password');
    this.submitButton = form.getByTestId('register-submit');
    // Form-level error (e.g. duplicate email) and per-field validation errors.
    this.errorMessages = form.getByTestId(/-error$/);
    this.address = new AddressForm(page, form);
  }

  protected override async waitUntilReady(): Promise<void> {
    await this.firstName.waitFor();
  }

  /** Every error currently shown by the form, exposed for web-first assertions. */
  get errors(): Locator {
    return this.errorMessages;
  }

  /** Fills the whole form with the customer's details and submits it. */
  async register(customer: CustomerData): Promise<void> {
    await this.firstName.fill(customer.first_name);
    await this.lastName.fill(customer.last_name);
    await this.dateOfBirth.fill(customer.dob);
    await this.address.fill(customer.address);
    await this.phone.fill(customer.phone);
    await this.email.fill(customer.email);
    await this.password.fill(customer.password);
    await this.submitButton.click();
  }
}
