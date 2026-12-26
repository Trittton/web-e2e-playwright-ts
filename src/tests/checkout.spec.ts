import type { Page } from '@playwright/test';
import { APPLE_JUICE, APPLE_POMACE, DELIVERIES, type Delivery, money } from '../data/catalogue';
import { expect, test } from '../fixtures';
import { BasketPage } from '../pages/basket-page';
import { CheckoutPage, ConfirmationPage, OrderHistoryPage } from '../pages/checkout-pages';

const ITEMS_CENTS = 2 * APPLE_JUICE.priceCents + APPLE_POMACE.priceCents;

test.beforeEach(async ({ shopApi, shopper }) => {
  await shopApi.addToBasket(shopper, APPLE_JUICE, 2);
  await shopApi.addToBasket(shopper, APPLE_POMACE, 1);
  await shopApi.addAddress(shopper);
  await shopApi.addCard(shopper);
});

interface Review {
  checkout: CheckoutPage;
  /** The price printed next to the chosen delivery on the delivery step. */
  selectedDeliveryPrice: string;
}

async function goToReview(page: Page, delivery: Delivery): Promise<Review> {
  const basket = new BasketPage(page);
  const checkout = new CheckoutPage(page);
  await basket.open();
  await basket.checkoutButton.click();
  await checkout.chooseAddress('Testvej 1');
  const selectedDeliveryPrice = await checkout.chooseDelivery(delivery.name);
  await checkout.choosePayment('1111');
  return { checkout, selectedDeliveryPrice };
}

for (const delivery of DELIVERIES) {
  test(`the review adds ${delivery.name} to the total`, async ({ shopperPage: page }) => {
    const { checkout, selectedDeliveryPrice } = await goToReview(page, delivery);

    await expect(checkout.summary('Items')).toHaveText(money(ITEMS_CENTS));
    await expect(
      checkout.summary('Delivery'),
      `Delivery option showed ${selectedDeliveryPrice}. Expected review fee: ${money(delivery.priceCents)}.`,
    ).toHaveText(money(delivery.priceCents));
    await expect(checkout.summary('Total Price')).toHaveText(
      money(ITEMS_CENTS + delivery.priceCents),
    );
  });
}

test('a paid order is stored, shown in the history and leaves the basket empty', async ({
  shopperPage: page,
  shopApi,
  shopper,
}) => {
  const [delivery] = DELIVERIES;
  const totalCents = ITEMS_CENTS + delivery.priceCents;
  const confirmation = new ConfirmationPage(page);
  const history = new OrderHistoryPage(page);

  const { checkout } = await goToReview(page, delivery);
  await checkout.pay();
  await expect(confirmation.heading).toBeVisible();
  await expect(confirmation.deliveryNote(delivery.days)).toBeVisible();
  const orderId = confirmation.orderId();

  // The screen can be right while the stored order is wrong, so check both.
  const orders = await shopApi.orders(shopper);
  expect(orders).toHaveLength(1);
  expect(orders[0]).toMatchObject({
    orderId,
    products: [
      { name: APPLE_JUICE.name, quantity: 2 },
      { name: APPLE_POMACE.name, quantity: 1 },
    ],
  });
  expect(orders[0]?.totalPrice).toBeCloseTo(totalCents / 100, 2);
  expect(await shopApi.basketLines(shopper), 'the basket is emptied').toEqual([]);

  await history.open();
  await expect(history.order(orderId)).toContainText(money(totalCents));
});
