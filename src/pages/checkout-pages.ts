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

  /** Returns the price printed in the chosen row, read before leaving the step. */
  async chooseDelivery(name: string): Promise<string> {
    await this.select(name);
    // Read what is on screen right now, without waiting: only the currency amount is kept.
    const rowTexts = await this.row(name).allInnerTexts();
    const shownPrice = /\d+(?:[.,]\d+)?\s?\p{Sc}/u.exec(rowTexts.join(' '))?.[0] ?? 'no price';
    await this.continueTo('**/#/payment/shop');
    return shownPrice;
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
    await this.select(rowText);
    await this.continueTo(nextUrl);
  }

  private row(rowText: string): Locator {
    return this.page.getByRole('row').filter({ hasText: rowText });
  }

  private async select(rowText: string): Promise<void> {
    await this.row(rowText).getByRole('radio').check();
  }

  private async continueTo(nextUrl: string): Promise<void> {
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
