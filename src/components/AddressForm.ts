import type { Locator, Request } from '@playwright/test';
import type { Address } from '@data/factories/address.factory';
import { BaseComponent } from './BaseComponent';

const isPostcodeLookup = (url: string): boolean => url.includes('/postcode-lookup');

/**
 * Postal address fields, shared by the registration form and the checkout billing step.
 *
 * Once country, postcode and house number are set, the app looks the address up
 * (`GET /postcode-lookup`, debounced, currently fired twice) and overwrites street, city
 * and state with the result. To stay deterministic the form waits until every lookup it
 * triggered has completed, and only then types street, city and state.
 */
export class AddressForm extends BaseComponent {
  private readonly country: Locator;
  private readonly postalCode: Locator;
  private readonly houseNumber: Locator;
  private readonly street: Locator;
  private readonly city: Locator;
  private readonly state: Locator;

  constructor(root: Locator) {
    super(root);
    this.country = root.getByTestId('country');
    this.postalCode = root.getByTestId('postal_code');
    this.houseNumber = root.getByTestId('house_number');
    this.street = root.getByTestId('street');
    this.city = root.getByTestId('city');
    this.state = root.getByTestId('state');
  }

  /** Fills every address field with the given values. */
  async fill(address: Address): Promise<void> {
    await this.country.selectOption(address.country);
    await this.whileTrackingLookups(async () => {
      await this.houseNumber.fill(address.house_number);
      await this.postalCode.fill(address.postal_code);
    });
    await this.street.fill(address.street);
    await this.city.fill(address.city);
    await this.state.fill(address.state);
  }

  /**
   * Runs `action`, waits for the postcode lookup it triggers, then for every other lookup
   * issued meanwhile, so no late response can overwrite fields typed afterwards.
   */
  private async whileTrackingLookups(action: () => Promise<void>): Promise<void> {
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
