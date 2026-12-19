import type { Locator, Page, Request } from '@playwright/test';
import type { Address } from '@data/factories/address.factory';

const isPostcodeLookup = (url: string): boolean => url.includes('/postcode-lookup');

/**
 * Postal address fields, shared by the registration form and the checkout billing step.
 *
 * Once country, postcode and house number are set, the app looks the address up
 * (`GET /postcode-lookup`, debounced, currently fired twice) and overwrites street, city
 * and state with the result. To stay deterministic the form waits until every lookup has
 * completed before typing street, city and state, or before reading the fields.
 */
export class AddressForm {
  private readonly country: Locator;
  private readonly postalCode: Locator;
  private readonly houseNumber: Locator;
  private readonly street: Locator;
  private readonly city: Locator;
  private readonly state: Locator;

  /**
   * @param page page hosting the form (lookups are observed on its network traffic)
   * @param scope element containing the fields; the whole page when they are unambiguous
   */
  constructor(
    private readonly page: Page,
    scope: Page | Locator = page,
  ) {
    this.country = scope.getByTestId('country');
    this.postalCode = scope.getByTestId('postal_code');
    this.houseNumber = scope.getByTestId('house_number');
    this.street = scope.getByTestId('street');
    this.city = scope.getByTestId('city');
    this.state = scope.getByTestId('state');
  }

  /** Fills every address field with the given values. */
  async fill(address: Address): Promise<void> {
    await this.country.selectOption(address.country);
    await this.afterAutocomplete(async () => {
      await this.houseNumber.fill(address.house_number);
      await this.postalCode.fill(address.postal_code);
    });
    await this.street.fill(address.street);
    await this.city.fill(address.city);
    await this.state.fill(address.state);
  }

  /**
   * Completes street, city and state where they are empty (e.g. the lookup found no
   * state), keeping whatever the form already shows elsewhere.
   */
  async completeMissing(address: Address): Promise<void> {
    for (const [field, value] of [
      [this.street, address.street],
      [this.city, address.city],
      [this.state, address.state],
    ] as const) {
      if ((await field.inputValue()) === '') await field.fill(value);
    }
  }

  /** Current values of the fields, as the customer sees them. */
  async values(): Promise<Address> {
    await this.street.waitFor();
    return {
      country: await this.country.inputValue(),
      postal_code: await this.postalCode.inputValue(),
      house_number: await this.houseNumber.inputValue(),
      street: await this.street.inputValue(),
      city: await this.city.inputValue(),
      state: await this.state.inputValue(),
    };
  }

  /**
   * Runs an action that triggers the address autocompletion (typing a postcode, or
   * opening a page that pre-fills a saved address), then waits for the first lookup and
   * every other lookup issued meanwhile, so no late response overwrites the fields.
   */
  async afterAutocomplete(action: () => Promise<void>): Promise<void> {
    const issued: Request[] = [];
    const track = (request: Request): void => {
      if (isPostcodeLookup(request.url())) issued.push(request);
    };
    this.page.on('request', track);
    try {
      const firstLookup = this.page.waitForResponse((response) => isPostcodeLookup(response.url()));
      await action();
      await firstLookup;
      await Promise.all(issued.map(async (request) => (await request.response())?.finished()));
    } finally {
      this.page.off('request', track);
    }
  }
}
