import type { Locator, Page } from '@playwright/test';

export class CataloguePage {
  /** One card per product. */
  readonly products: Locator;
  readonly noResults: Locator;
  readonly resultCount: Locator;
  readonly basketButton: Locator;

  constructor(private readonly page: Page) {
    this.products = page.getByRole('article');
    this.noResults = page.getByText('No results found', { exact: true });
    this.resultCount = page.getByRole('status').filter({ hasText: / of \d+/ });
    this.basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
  }

  async open(): Promise<void> {
    await this.page.goto('/#/search');
  }

  async search(term: string): Promise<void> {
    await this.page.getByRole('button', { name: 'Open search' }).click();
    const input = this.page.locator('app-mat-search-bar input');
    await input.fill(term);
    await input.press('Enter');
  }

  // Matches the whole name: "Apple Juice" is also a part of "Pineapple Juice".
  product(name: string): Locator {
    return this.products.filter({ has: this.page.getByRole('img', { name, exact: true }) });
  }

  async addToBasket(name: string): Promise<void> {
    await this.product(name).getByRole('button', { name: 'Add to Basket' }).click();
  }
}
