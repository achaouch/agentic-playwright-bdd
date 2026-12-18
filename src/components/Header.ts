import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from './BaseComponent';

/**
 * Top navigation bar: categories, account menu and cart badge.
 * On small viewports the links are collapsed behind a toggle: every action and state
 * query expands the menu first, so callers stay viewport-agnostic.
 */
export class Header extends BaseComponent {
  private readonly menuToggle: Locator;
  private readonly homeLink: Locator;
  private readonly signInLink: Locator;
  private readonly accountMenu: Locator;
  private readonly signOutLink: Locator;
  private readonly cartLink: Locator;
  private readonly cartQuantityBadge: Locator;

  constructor(page: Page) {
    super(page.getByRole('navigation').filter({ has: page.getByTestId('nav-home') }));
    this.menuToggle = this.root.getByRole('button', { name: 'Toggle navigation' });
    this.homeLink = this.root.getByTestId('nav-home');
    this.signInLink = this.root.getByTestId('nav-sign-in');
    this.accountMenu = this.root.getByTestId('nav-menu');
    this.signOutLink = this.root.getByTestId('nav-sign-out');
    this.cartLink = this.root.getByTestId('nav-cart');
    this.cartQuantityBadge = this.root.getByTestId('cart-quantity');
  }

  /** Account menu button, labelled with the signed-in customer's full name. */
  get userMenu(): Locator {
    return this.accountMenu;
  }

  /** Cart quantity badge, rendered only when the cart holds items. */
  get cartBadge(): Locator {
    return this.cartQuantityBadge;
  }

  /** "Sign in" link, rendered only for anonymous visitors. */
  get signIn(): Locator {
    return this.signInLink;
  }

  /** Reveals the navigation links when collapsed (mobile); no-op on wide viewports. */
  async expand(): Promise<void> {
    await this.root.waitFor();
    if (await this.homeLink.isVisible()) return;
    await this.menuToggle.click();
    await this.homeLink.waitFor({ state: 'visible' });
  }

  /** Opens the login page. */
  async goToSignIn(): Promise<void> {
    await this.expand();
    await this.signInLink.click();
  }

  /** Opens the cart (first checkout step). */
  async openCart(): Promise<void> {
    await this.expand();
    await this.cartLink.click();
  }

  /** Signs the current customer out through the account menu. */
  async signOut(): Promise<void> {
    await this.expand();
    await this.accountMenu.click();
    await this.signOutLink.click();
  }

  /** Name displayed in the account menu, or `null` when nobody is signed in. */
  async signedInUserName(): Promise<string | null> {
    await this.expand();
    if (!(await this.accountMenu.isVisible())) return null;
    return (await this.accountMenu.innerText()).trim();
  }

  /** Number of items shown on the cart badge; `0` when the badge is hidden. */
  async cartQuantity(): Promise<number> {
    await this.expand();
    if (!(await this.cartQuantityBadge.isVisible())) return 0;
    return Number.parseInt(await this.cartQuantityBadge.innerText(), 10);
  }
}
