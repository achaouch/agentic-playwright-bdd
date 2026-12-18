import { test as base } from 'playwright-bdd';
import { Header } from '@components/Header';
import { AccountPage } from '@pages/AccountPage';
import { AdminDashboardPage } from '@pages/AdminDashboardPage';
import { HomePage } from '@pages/HomePage';
import { LoginPage } from '@pages/LoginPage';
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
});
