import { newCredentials } from '../api/shop-api';
import { expect, test } from '../fixtures';
import { AccountMenu, LoginPage, RegistrationPage } from '../pages/account-pages';

test('a new customer can register and log in', async ({ page }) => {
  const { email, password } = newCredentials();
  const registration = new RegistrationPage(page);
  const login = new LoginPage(page);
  const menu = new AccountMenu(page);

  await registration.open();
  await registration.register(email, password);
  await expect(page).toHaveURL(/#\/login$/);

  await login.logIn(email, password);
  await expect(page).toHaveURL(/#\/search$/);
  await menu.open();
  await expect(menu.signedInAs(email)).toBeVisible();
});

test('a wrong password is rejected with a reason', async ({ page, shopper }) => {
  const login = new LoginPage(page);
  const menu = new AccountMenu(page);

  await login.open();
  await login.logIn(shopper.email, `${shopper.password}-wrong`);

  await expect(login.error).toBeVisible();
  await expect(page).toHaveURL(/#\/login$/);
  await menu.open();
  await expect(menu.item('Login')).toBeVisible();
});

test('logging out ends the session in the browser', async ({ page, shopper }) => {
  const login = new LoginPage(page);
  const menu = new AccountMenu(page);

  await login.open();
  await login.logIn(shopper.email, shopper.password);
  await expect(page).toHaveURL(/#\/search$/);

  await menu.open();
  await menu.item('Logout').click();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('token')), {
      message: 'the token should be removed from the browser',
    })
    .toBeNull();

  await page.reload();
  await menu.open();
  await expect(menu.item('Login')).toBeVisible();
});
