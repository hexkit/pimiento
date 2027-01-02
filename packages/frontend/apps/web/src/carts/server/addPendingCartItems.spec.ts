import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./addPendingCartItem.ts'), () => ({
  addPendingCartItem: vitest.fn(),
}));
vitest.mock(import('./isProductGone.ts'), () => ({
  isProductGone: vitest.fn(),
}));
vitest.mock(import('./pendingCartItemsCookie.ts'), () => ({
  writePendingCartItemsCookie: vitest.fn(),
}));

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { buildChosenProductHref } from '../calculations/buildChosenProductHref.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { type PendingCartItemSettlement } from '../models/PendingCartItemSettlement.ts';
import { addPendingCartItem } from './addPendingCartItem.ts';
import { addPendingCartItems } from './addPendingCartItems.ts';
import { isProductGone } from './isProductGone.ts';
import { writePendingCartItemsCookie } from './pendingCartItemsCookie.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const FIRST_ITEM_FIXTURE: PendingCartItem = CartFixtures.anyPendingItem;
const SECOND_ITEM_FIXTURE: PendingCartItem = CartFixtures.anotherPendingItem;
const ADDED_FIXTURE: PendingCartItemSettlement = {
  keptItem: undefined,
  result: { isSuccess: true, value: { status: 'added' } },
};
const CLAIMED_FIXTURE: PendingCartItemSettlement = {
  keptItem: undefined,
  result: { isSuccess: true, value: { status: 'already-claimed' } },
};
const QUESTION_FIXTURE: PendingCartItemSettlement = {
  keptItem: FIRST_ITEM_FIXTURE,
  result: {
    isSuccess: true,
    value: {
      question: { cartCountryCode: 'US', isShippingAddressRemoved: false },
      status: 'question',
    },
  },
};
const REFUSED_FIXTURE: PendingCartItemSettlement = {
  keptItem: undefined,
  result: { code: 'cart-limit-reached', isSuccess: false },
};

describe(addPendingCartItems, () => {
  describe.each<
    [string, PendingCartItemSettlement, PendingCartItemSettlement, string]
  >([
    ['both items are added', ADDED_FIXTURE, ADDED_FIXTURE, '/cart'],
    [
      'another request claimed the first item',
      CLAIMED_FIXTURE,
      ADDED_FIXTURE,
      '/cart?addition=item-no-longer-waiting',
    ],
    [
      'another request claimed both items',
      CLAIMED_FIXTURE,
      CLAIMED_FIXTURE,
      '/cart?addition=item-no-longer-waiting',
    ],
  ])(
    'when called, and %s',
    (
      _: string,
      firstSettlementFixture: PendingCartItemSettlement,
      secondSettlementFixture: PendingCartItemSettlement,
      expectedHref: string,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (addPendingCartItem as Mock<typeof addPendingCartItem>)
          .mockResolvedValueOnce(firstSettlementFixture)
          .mockResolvedValueOnce(secondSettlementFixture);

        result = await addPendingCartItems(
          ACCESS_TOKEN_FIXTURE,
          [FIRST_ITEM_FIXTURE, SECOND_ITEM_FIXTURE],
          'country',
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should try both, with the agreement for the first one only', () => {
        expect((addPendingCartItem as Mock).mock.calls).toStrictEqual([
          [ACCESS_TOKEN_FIXTURE, FIRST_ITEM_FIXTURE, 'country'],
          [ACCESS_TOKEN_FIXTURE, SECOND_ITEM_FIXTURE, 'none'],
        ]);
      });

      it('should keep none waiting', () => {
        expect(writePendingCartItemsCookie).toHaveBeenCalledExactlyOnceWith([]);
      });

      it('should return the cart page, which says when an item was claimed', () => {
        expect(result).toStrictEqual({ isSuccess: true, value: expectedHref });
      });
    },
  );

  describe('when called, and another request claimed the first item, and the second one is refused', () => {
    let result: unknown;

    beforeAll(async () => {
      (addPendingCartItem as Mock<typeof addPendingCartItem>)
        .mockResolvedValueOnce(CLAIMED_FIXTURE)
        .mockResolvedValueOnce(REFUSED_FIXTURE);
      (isProductGone as Mock<typeof isProductGone>).mockResolvedValueOnce(
        false,
      );

      result = await addPendingCartItems(
        ACCESS_TOKEN_FIXTURE,
        [FIRST_ITEM_FIXTURE, SECOND_ITEM_FIXTURE],
        'none',
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return the page that says both', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: buildChosenProductHref(SECOND_ITEM_FIXTURE, [
          'item-no-longer-waiting',
          'cart-limit-reached',
        ]),
      });
    });
  });

  describe.each<
    [string, PendingCartItemSettlement, boolean, PendingCartItem[], string]
  >([
    [
      'needs an answer',
      QUESTION_FIXTURE,
      false,
      [FIRST_ITEM_FIXTURE, SECOND_ITEM_FIXTURE],
      buildChosenProductHref(FIRST_ITEM_FIXTURE, []),
    ],
    [
      'is refused',
      REFUSED_FIXTURE,
      false,
      [SECOND_ITEM_FIXTURE],
      buildChosenProductHref(FIRST_ITEM_FIXTURE, ['cart-limit-reached']),
    ],
    [
      'needs an answer, and its product is gone',
      QUESTION_FIXTURE,
      true,
      [SECOND_ITEM_FIXTURE],
      '/cart?addition=product-variant-not-found',
    ],
    [
      'is refused, and its product is gone',
      REFUSED_FIXTURE,
      true,
      [SECOND_ITEM_FIXTURE],
      '/cart?addition=product-variant-not-found',
    ],
  ])(
    'when called, and the first item %s',
    (
      _: string,
      settlementFixture: PendingCartItemSettlement,
      isProductGoneFixture: boolean,
      expectedWaitingItems: PendingCartItem[],
      expectedHref: string,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          addPendingCartItem as Mock<typeof addPendingCartItem>
        ).mockResolvedValueOnce(settlementFixture);
        (isProductGone as Mock<typeof isProductGone>).mockResolvedValueOnce(
          isProductGoneFixture,
        );

        result = await addPendingCartItems(
          ACCESS_TOKEN_FIXTURE,
          [FIRST_ITEM_FIXTURE, SECOND_ITEM_FIXTURE],
          'none',
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not add the second one', () => {
        expect(addPendingCartItem).toHaveBeenCalledExactlyOnceWith(
          ACCESS_TOKEN_FIXTURE,
          FIRST_ITEM_FIXTURE,
          'none',
        );
      });

      it('should keep what still waits', () => {
        expect(writePendingCartItemsCookie).toHaveBeenCalledExactlyOnceWith(
          expectedWaitingItems,
        );
      });

      it('should return the page that says why', () => {
        expect(result).toStrictEqual({ isSuccess: true, value: expectedHref });
      });
    },
  );

  describe('when called, and the session has ended', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        addPendingCartItem as Mock<typeof addPendingCartItem>
      ).mockResolvedValueOnce({
        keptItem: FIRST_ITEM_FIXTURE,
        result: { code: 'authentication-required', isSuccess: false },
      });

      result = await addPendingCartItems(
        ACCESS_TOKEN_FIXTURE,
        [FIRST_ITEM_FIXTURE, SECOND_ITEM_FIXTURE],
        'none',
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should keep the items for the next sign-in', () => {
      expect(writePendingCartItemsCookie).toHaveBeenCalledExactlyOnceWith([
        FIRST_ITEM_FIXTURE,
        SECOND_ITEM_FIXTURE,
      ]);
    });

    it('should not ask for the product', () => {
      expect(isProductGone).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual({
        code: 'authentication-required',
        isSuccess: false,
      });
    });
  });
});
