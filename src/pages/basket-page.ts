import type { Locator, Page } from '@playwright/test';

export class BasketPage {
  readonly total: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.total = page.getByText(/^\s*Total Price:/);
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async open(): Promise<void> {
    await this.page.goto('/#/basket');
  }

  line(productName: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByRole('cell', { name: productName, exact: true }) });
  }

  quantity(productName: string): Locator {
    return this.line(productName).getByRole('cell').nth(2);
  }

  // The icon buttons in a basket line have no accessible name, so they are
  // addressed by position: decrease, increase, remove.
  async increase(productName: string): Promise<void> {
    await this.line(productName).getByRole('button').nth(1).click();
  }

  async remove(productName: string): Promise<void> {
    await this.line(productName).getByRole('button').nth(2).click();
  }
}
