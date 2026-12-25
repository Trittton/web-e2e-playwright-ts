import type { Locator, Page } from '@playwright/test';

export class RegistrationPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    // The question list ignores clicks until its options have been loaded.
    const questions = this.page.waitForResponse('**/api/SecurityQuestions/');
    await this.page.goto('/#/register');
    await (await questions).finished();
  }

  async register(email: string, password: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Email address field' }).fill(email);
    await this.page.getByRole('textbox', { name: 'Field for the password' }).fill(password);
    await this.page.getByRole('textbox', { name: 'Field to confirm the password' }).fill(password);
    await this.page
      .getByRole('combobox', { name: 'Selection list for the security question' })
      .click();
    await this.page.getByRole('option', { name: 'Your favorite book?' }).click();
    await this.page
      .getByRole('textbox', { name: 'Field for the answer to the security question' })
      .fill('e2e');
    await this.page.getByRole('button', { name: 'Button to complete the registration' }).click();
  }
}

export class LoginPage {
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.error = page.getByText('Invalid email or password.');
  }

  async open(): Promise<void> {
    await this.page.goto('/#/login');
  }

  async logIn(email: string, password: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await this.page
      .getByRole('textbox', { name: 'Text field for the login password' })
      .fill(password);
    await this.page.getByRole('button', { name: 'Login', exact: true }).click();
  }
}

export class AccountMenu {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.getByRole('button', { name: 'Show/hide account menu' }).click();
  }

  item(name: string): Locator {
    return this.page.getByRole('menuitem', { name });
  }

  signedInAs(email: string): Locator {
    return this.item('Go to user profile').filter({ hasText: email });
  }
}
