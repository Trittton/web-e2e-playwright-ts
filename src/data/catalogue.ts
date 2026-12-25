/**
 * Expected values are written down here instead of being read from the API,
 * so a wrong price in the application cannot agree with itself.
 * They belong to the pinned Juice Shop version. Prices are in cents.
 */
export interface Product {
  id: number;
  name: string;
  priceCents: number;
}

export const APPLE_JUICE: Product = { id: 1, name: 'Apple Juice (1000ml)', priceCents: 199 };
export const APPLE_POMACE: Product = { id: 24, name: 'Apple Pomace', priceCents: 89 };
export const PINEAPPLE_JUICE: Product = {
  id: 47,
  name: 'Pineapple Juice (1000ml)',
  priceCents: 299,
};

export interface Delivery {
  name: string;
  priceCents: number;
  days: number;
}

export const DELIVERIES: [Delivery, Delivery, Delivery] = [
  { name: 'One Day Delivery', priceCents: 99, days: 1 },
  { name: 'Fast Delivery', priceCents: 50, days: 3 },
  { name: 'Standard Delivery', priceCents: 0, days: 5 },
];

/** 586 -> "5.86¤", the way the shop prints money. */
export const money = (cents: number): string => `${(cents / 100).toFixed(2)}¤`;
