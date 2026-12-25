import { type APIRequestContext, type APIResponse, expect } from '@playwright/test';
import type { Product } from '../data/catalogue';

export interface Shopper {
  email: string;
  password: string;
  token: string;
  basketId: number;
}

export interface Order {
  orderId: string;
  totalPrice: number;
  products: { name: string; quantity: number }[];
}

let sequence = 0;

/** Unique across parallel workers and repeated runs against the same instance. */
export function newCredentials(): { email: string; password: string } {
  const suffix = `${Date.now()}-${process.pid}-${sequence++}`;
  return { email: `e2e-${suffix}@example.test`, password: 'Correct-Horse-1' };
}

/**
 * Prepares state over HTTP and reads back what the server stored.
 * Every setup call is checked, so broken test data fails here and not in the UI.
 */
export class ShopApi {
  constructor(private readonly request: APIRequestContext) {}

  async registerShopper(): Promise<Shopper> {
    const { email, password } = newCredentials();
    await this.created(
      await this.request.post('/api/Users/', {
        data: {
          email,
          password,
          passwordRepeat: password,
          securityQuestion: { id: 1 },
          securityAnswer: 'e2e',
        },
      }),
    );

    const login = await this.request.post('/rest/user/login', { data: { email, password } });
    await expect(login).toBeOK();
    const { authentication } = (await login.json()) as {
      authentication: { token: string; bid: number };
    };
    return { email, password, token: authentication.token, basketId: authentication.bid };
  }

  async addToBasket(shopper: Shopper, product: Product, quantity: number): Promise<void> {
    const response = await this.postBasketItem(shopper, product, quantity);
    await expect(response).toBeOK();
  }

  postBasketItem(shopper: Shopper, product: Product, quantity: number): Promise<APIResponse> {
    return this.request.post('/api/BasketItems/', {
      headers: this.auth(shopper),
      data: { ProductId: product.id, BasketId: String(shopper.basketId), quantity },
    });
  }

  async addAddress(shopper: Shopper): Promise<void> {
    await this.created(
      await this.request.post('/api/Addresss/', {
        headers: this.auth(shopper),
        data: {
          fullName: 'Test Buyer',
          mobileNum: 12345678,
          streetAddress: 'Testvej 1',
          zipCode: '6400',
          city: 'Sonderborg',
          state: '',
          country: 'Denmark',
        },
      }),
    );
  }

  async addCard(shopper: Shopper): Promise<void> {
    await this.created(
      await this.request.post('/api/Cards/', {
        headers: this.auth(shopper),
        // 4111… is the public test number used by payment providers.
        data: {
          fullName: 'Test Buyer',
          cardNum: 4111111111111111,
          expMonth: '12',
          expYear: '2099',
        },
      }),
    );
  }

  /** Reads a basket. The caller may be anonymous or differ from the basket's owner. */
  getBasket(basketId: number, reader?: Shopper): Promise<APIResponse> {
    return this.request.get(`/rest/basket/${basketId}`, {
      headers: reader ? this.auth(reader) : {},
    });
  }

  async basketLines(shopper: Shopper): Promise<{ name: string; quantity: number }[]> {
    const response = await this.getBasket(shopper.basketId, shopper);
    await expect(response).toBeOK();
    const { data } = (await response.json()) as {
      data: { Products: { name: string; BasketItem: { quantity: number } }[] };
    };
    return data.Products.map(({ name, BasketItem }) => ({ name, quantity: BasketItem.quantity }));
  }

  async orders(shopper: Shopper): Promise<Order[]> {
    const response = await this.request.get('/rest/order-history', {
      headers: this.auth(shopper),
    });
    await expect(response).toBeOK();
    return ((await response.json()) as { data: Order[] }).data;
  }

  /** Pieces left per product id. Any signed-in shopper may read it. */
  async stock(): Promise<Map<number, number>> {
    const response = await this.request.get('/api/Quantitys/', {
      headers: this.auth(await this.registerShopper()),
    });
    await expect(response).toBeOK();
    const { data } = (await response.json()) as {
      data: { ProductId: number; quantity: number }[];
    };
    return new Map(data.map(({ ProductId, quantity }) => [ProductId, quantity]));
  }

  private auth(shopper: Shopper): Record<string, string> {
    return { Authorization: `Bearer ${shopper.token}` };
  }

  private async created(response: APIResponse): Promise<void> {
    expect(response.status(), await response.text()).toBe(201);
  }
}
