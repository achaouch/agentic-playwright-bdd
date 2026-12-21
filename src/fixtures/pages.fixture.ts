import { test as base } from 'playwright-bdd';
import { AccessibilityAudit } from '@a11y/AccessibilityAudit';
import { Header } from '@components/Header';
import { AccountPage } from '@pages/AccountPage';
import { AdminDashboardPage } from '@pages/AdminDashboardPage';
import { CartPage } from '@pages/CartPage';
import { CheckoutPage } from '@pages/CheckoutPage';
import { ContactPage } from '@pages/ContactPage';
import { HomePage } from '@pages/HomePage';
import { LoginPage } from '@pages/LoginPage';
import { ProductPage } from '@pages/ProductPage';
import { RegisterPage } from '@pages/RegisterPage';

/** Page Objects injected into step definitions, created lazily per scenario. */
export interface PageFixtures {
  /** Navigation bar shared by every page. */
  header: Header;
  homePage: HomePage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  accountPage: AccountPage;
  adminDashboardPage: AdminDashboardPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  contactPage: ContactPage;
  /** axe-core audit of whatever page is currently displayed. */
  accessibility: AccessibilityAudit;
}

export const pagesTest = base.extend<PageFixtures>({
  header: async ({ page }, use) => {
    await use(new Header(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  accountPage: async ({ page }, use) => {
    await use(new AccountPage(page));
  },
  adminDashboardPage: async ({ page }, use) => {
    await use(new AdminDashboardPage(page));
  },
  contactPage: async ({ page }, use) => {
    await use(new ContactPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  accessibility: async ({ page }, use) => {
    await use(new AccessibilityAudit(page));
  },
});
