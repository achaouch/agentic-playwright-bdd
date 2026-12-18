import type { CountryCode } from '../static/countries';
import { buildAddress } from '../factories/address.factory';
import { buildCustomer, type CustomerData } from '../factories/user.factory';

/**
 * Fluent builder over {@link buildCustomer}, for scenarios that care about one or two
 * attributes and want everything else valid by default.
 *
 * @example aCustomer().from('FR').withPassword('weak').build()
 */
export class CustomerBuilder {
  private overrides: Partial<CustomerData> = {};

  /** Forces the email address. */
  withEmail(email: string): this {
    this.overrides = { ...this.overrides, email };
    return this;
  }

  /** Forces the password (e.g. to exercise the password policy). */
  withPassword(password: string): this {
    this.overrides = { ...this.overrides, password };
    return this;
  }

  /** Sets the date of birth (`YYYY-MM-DD`). */
  bornOn(dob: string): this {
    this.overrides = { ...this.overrides, dob };
    return this;
  }

  /** Places the customer's address in the given country. */
  from(country: CountryCode): this {
    this.overrides = { ...this.overrides, address: buildAddress({ country }) };
    return this;
  }

  /** Returns a new customer; each call generates fresh unique data. */
  build(): CustomerData {
    return buildCustomer(this.overrides);
  }
}

/** Starts a {@link CustomerBuilder}. */
export const aCustomer = (): CustomerBuilder => new CustomerBuilder();
