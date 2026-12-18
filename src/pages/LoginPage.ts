import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Sign-in form (`/auth/login`). */
export class LoginPage extends BasePage {
  protected readonly path = '/auth/login';

  private readonly loginForm: Locator;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly submitButton: Locator;
  private readonly registerLink: Locator;
  private readonly errorMessages: Locator;

  constructor(page: Page) {
    super(page);
    const form = page.getByTestId('login-form');
    this.loginForm = form;
    this.emailInput = form.getByTestId('email');
    this.passwordInput = form.getByTestId('password');
    this.submitButton = form.getByTestId('login-submit');
    this.registerLink = page.getByTestId('register-link');
    // Field-level validation errors, and the bad-credentials error rendered next to the form.
    this.errorMessages = page.getByTestId(/^(login|email|password)-error$/);
  }

  protected override async waitUntilReady(): Promise<void> {
    await this.emailInput.waitFor();
  }

  /** The sign-in form, exposed for web-first assertions. */
  get form(): Locator {
    return this.loginForm;
  }

  /** Every error currently shown by the form, exposed for web-first assertions. */
  get errors(): Locator {
    return this.errorMessages;
  }

  /** Submits the form with the given credentials (either may be empty). */
  async signIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  /** Follows the "Register your account" link. */
  async goToRegistration(): Promise<void> {
    await this.registerLink.click();
  }

  /** Texts of the visible error messages. */
  async errorTexts(): Promise<string[]> {
    return (await this.errorMessages.allInnerTexts()).map((text) => text.trim());
  }
}
