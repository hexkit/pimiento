import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./addItemToCart.ts'), () => ({
  addItemToCart: vitest.fn(),
}));
vitest.mock(import('./claimPendingCartItem.ts'), () => ({
  claimPendingCartItem: vitest.fn(),
}));

import {
  type HttpApiFailure,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { type PendingCartItemSettlement } from '../models/PendingCartItemSettlement.ts';
import { addItemToCart } from './addItemToCart.ts';
import { addPendingCartItem } from './addPendingCartItem.ts';
import { claimPendingCartItem } from './claimPendingCartItem.ts';

const ITEM_FIXTURE: PendingCartItem = CartFixtures.anyPendingItem;
const QUESTION_RESULT_FIXTURE: HttpApiResult<CartAdditionOutcome> = {
  isSuccess: true,
  value: {
    question: { cartCountryCode: 'US', isShippingAddressRemoved: false },
    status: 'question',
  },
};
const UNAVAILABLE_FIXTURE: HttpApiFailure = {
  code: 'service-unavailable',
  isSuccess: false,
};
const ANOTHER_ID_PATTERN: RegExp = new RegExp(
  `^(?!${ITEM_FIXTURE.id})[0-9a-f-]{36}$`,
);
const KEPT_WITH_A_NEW_IDENTIFIER: unknown = {
  ...ITEM_FIXTURE,
  id: expect.stringMatching(ANOTHER_ID_PATTERN),
};

describe(addPendingCartItem, () => {
  describe.each<[string, HttpApiResult<CartAdditionOutcome>]>([
    ['the cart is for another country', QUESTION_RESULT_FIXTURE],
    ['the cart cannot be read', UNAVAILABLE_FIXTURE],
  ])(
    'when called, and %s, before the claim',
    (_: string, resultFixture: HttpApiResult<CartAdditionOutcome>) => {
      let result: PendingCartItemSettlement;

      beforeAll(async () => {
        (addItemToCart as Mock<typeof addItemToCart>).mockResolvedValueOnce(
          resultFixture,
        );

        result = await addPendingCartItem(
          SessionFixtures.any.accessToken,
          ITEM_FIXTURE,
          'country',
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should add the item with the agreement of the shopper', () => {
        expect(addItemToCart).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          {
            agreement: 'country',
            choice: ITEM_FIXTURE,
            claim: expect.any(Function),
          },
        );
      });

      it('should keep the same item', () => {
        expect(result).toStrictEqual({
          keptItem: ITEM_FIXTURE,
          result: resultFixture,
        });
      });
    },
  );

  describe.each<
    [
      string,
      HttpApiResult<boolean>,
      HttpApiResult<CartAdditionOutcome>,
      unknown,
    ]
  >([
    [
      'the item was added',
      { isSuccess: true, value: true },
      { isSuccess: true, value: { status: 'added' } },
      undefined,
    ],
    [
      'another request claimed the item',
      { isSuccess: true, value: false },
      { isSuccess: true, value: { status: 'already-claimed' } },
      undefined,
    ],
    [
      'the addition is in doubt',
      { isSuccess: true, value: true },
      {
        isSuccess: true,
        value: { failureCode: 'addition-in-doubt', status: 'failed' },
      },
      undefined,
    ],
    [
      'the item was refused',
      { isSuccess: true, value: true },
      { code: 'product-variant-not-found', isSuccess: false },
      undefined,
    ],
    [
      'the country changed',
      { isSuccess: true, value: true },
      QUESTION_RESULT_FIXTURE,
      KEPT_WITH_A_NEW_IDENTIFIER,
    ],
    [
      'the country changed, and the cart cannot be read again',
      { isSuccess: true, value: true },
      { code: 'cart-country-changed', isSuccess: false },
      KEPT_WITH_A_NEW_IDENTIFIER,
    ],
    [
      'the session ended',
      { isSuccess: true, value: true },
      { code: 'authentication-required', isSuccess: false },
      KEPT_WITH_A_NEW_IDENTIFIER,
    ],
    [
      'nobody knows whether the claim was stored',
      UNAVAILABLE_FIXTURE,
      UNAVAILABLE_FIXTURE,
      ITEM_FIXTURE,
    ],
  ])(
    'when called, and %s, after the claim',
    (
      _: string,
      claimResultFixture: HttpApiResult<boolean>,
      resultFixture: HttpApiResult<CartAdditionOutcome>,
      expectedKeptItem: unknown,
    ) => {
      let result: PendingCartItemSettlement;

      beforeAll(async () => {
        (
          claimPendingCartItem as Mock<typeof claimPendingCartItem>
        ).mockResolvedValueOnce(claimResultFixture);
        (addItemToCart as Mock<typeof addItemToCart>).mockImplementationOnce(
          async (
            _accessToken: string,
            { claim }: Parameters<typeof addItemToCart>[1],
          ) => {
            await claim();

            return resultFixture;
          },
        );

        result = await addPendingCartItem(
          SessionFixtures.any.accessToken,
          ITEM_FIXTURE,
          'none',
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should claim the item', () => {
        expect(claimPendingCartItem).toHaveBeenCalledExactlyOnceWith(
          ITEM_FIXTURE.id,
        );
      });

      it('should keep the item only while it still waits, with a new identifier when the old one is claimed', () => {
        expect(result.keptItem).toStrictEqual(expectedKeptItem);
      });

      it('should return the result', () => {
        expect(result.result).toStrictEqual(resultFixture);
      });
    },
  );
});
