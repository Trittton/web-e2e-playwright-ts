import type { Locator, Page } from '@playwright/test';

/** Address, delivery, payment and review: the steps between basket and order. */
export class CheckoutPage {
  readonly payButton: Locator;

  constructor(private readonly page: Page) {
    this.payButton = page.getByRole('button', { name: 'Complete your purchase' });
  }

  async chooseAddress(text: string): Promise<void> {
    await this.choose(text, '**/#/delivery-method');
  }

  async chooseDelivery(name: string): Promise<void> {
    await this.choose(name, '**/#/payment/shop');
  }

  async choosePayment(cardEnding: string): Promise<void> {
    await this.choose(cardEnding, '**/#/order-summary');
  }

  summary(label: 'Items' | 'Delivery' | 'Total Price'): Locator {
    return this.page
      .getByRole('row', { name: new RegExp(`^${label}`) })
      .getByRole('cell')
      .last();
  }

  async pay(): Promise<void> {
    await this.payButton.click();
  }

  private async choose(rowText: string, nextUrl: string): Promise<void> {
    await this.page.getByRole('row').filter({ hasText: rowText }).getByRole('radio').check();
    // Each step labels its button "Continue" but names it differently for screen readers.
    await this.page.locator('button').filter({ hasText: 'Continue' }).click();
    await this.page.waitForURL(nextUrl);
  }
}

export class ConfirmationPage {
  readonly heading: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Thank you for your purchase!' });
  }

  deliveryNote(days: number): Locator {
    return this.page.getByText(`Your order will be delivered in ${days} days.`);
  }

  /** The order number is only shown as part of the address of this page. */
  orderId(): string {
    const id = /order-completion\/([\w-]+)$/.exec(this.page.url())?.[1];
    if (!id) throw new Error(`No order number in ${this.page.url()}`);
    return id;
  }
}

export class OrderHistoryPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/#/order-history');
  }

  order(id: string): Locator {
    return this.page.locator('app-order-history mat-card').filter({ hasText: `#${id}` });
  }
}
