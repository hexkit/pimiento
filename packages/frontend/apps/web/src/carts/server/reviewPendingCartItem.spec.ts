import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../sessions/server/callWithSessionToken.ts'), () => ({
  callWithSessionToken: vitest.fn(),
}));
vitest.mock(import('./cartHttpApi.ts'), () => ({ findOpenCart: vitest.fn() }));
vitest.mock(import('./pendingCartItemsCookie.ts'), () => ({
  readPendingCartItemsCookie: vitest.fn(),
}));

import { type Cart } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { callWithSessionToken } from '../../sessions/server/callWithSessionToken.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { type PendingCartItemReview } from '../models/PendingCartItemReview.ts';
import { findOpenCart } from './cartHttpApi.ts';
import { readPendingCartItemsCookie } from './pendingCartItemsCookie.ts';
import { reviewPendingCartItem } from './reviewPendingCartItem.ts';

const ITEM_FIXTURE: PendingCartItem = CartFixtures.anyPendingItem;
const ANOTHER_ID_FIXTURE: string = 'c0000000-0000-4000-8000-000000000001';

describe(reviewPendingCartItem, () => {
  beforeAll(() => {
    (callWithSessionToken as Mock).mockImplementation(
      async (call: (accessToken: string) => Promise<unknown>) =>
        call(SessionFixtures.any.accessToken),
    );
  });

  describe.each<[string, PendingCartItem[]]>([
    ['no item waits', []],
    [
      'an item of another store waits',
      [{ ...ITEM_FIXTURE, storeId: ANOTHER_ID_FIXTURE }],
    ],
    [
      'an item of another product waits',
      [{ ...ITEM_FIXTURE, productId: ANOTHER_ID_FIXTURE }],
    ],
  ])('when called, and %s', (_: string, itemsFixture: PendingCartItem[]) => {
    let result: unknown;

    beforeAll(async () => {
      (readPendingCartItemsCookie as Mock).mockResolvedValueOnce(itemsFixture);

      result = await reviewPendingCartItem(
        ITEM_FIXTURE.storeId,
        ITEM_FIXTURE.productId,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not ask for the cart', () => {
      expect(findOpenCart).not.toHaveBeenCalled();
    });

    it('should return undefined', () => {
      expect(result).toBeUndefined();
    });
  });

  describe.each<
    [string, HttpApiResult<Cart | undefined>, PendingCartItemReview | undefined]
  >([
    [
      'the cart is for another country',
      { isSuccess: true, value: CartFixtures.withCountryUsAndShippingAddress },
      {
        item: ITEM_FIXTURE,
        question: { cartCountryCode: 'US', isShippingAddressRemoved: true },
      },
    ],
    [
      'the cart is for the same country',
      { isSuccess: true, value: CartFixtures.any },
      { item: ITEM_FIXTURE, question: undefined },
    ],
    [
      'there is no cart',
      HttpApiResultFixtures.withNoValue,
      { item: ITEM_FIXTURE, question: undefined },
    ],
    [
      'the cart cannot be read',
      HttpApiResultFixtures.anyFailure,
      { item: ITEM_FIXTURE, question: undefined },
    ],
    [
      'nobody is signed in',
      HttpApiResultFixtures.withCodeAuthenticationRequired,
      undefined,
    ],
  ])(
    'when called, and an item of the product waits, and %s',
    (
      _: string,
      cartResultFixture: HttpApiResult<Cart | undefined>,
      expectedResult: PendingCartItemReview | undefined,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (readPendingCartItemsCookie as Mock).mockResolvedValueOnce([
          CartFixtures.anotherPendingItem,
          ITEM_FIXTURE,
        ]);
        (findOpenCart as Mock).mockResolvedValueOnce(cartResultFixture);

        result = await reviewPendingCartItem(
          ITEM_FIXTURE.storeId,
          ITEM_FIXTURE.productId,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should ask for the cart of the store', () => {
        expect(findOpenCart).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          ITEM_FIXTURE.storeId,
        );
      });

      it('should return the item and the question', () => {
        expect(result).toStrictEqual(expectedResult);
      });
    },
  );
});
