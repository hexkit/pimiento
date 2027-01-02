import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./checkoutHttpApi.ts'), () => ({
  addShippingMethod: vitest.fn(),
  deleteShippingMethod: vitest.fn(),
  findCart: vitest.fn(),
}));

import { type Cart } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import {
  type HttpApiFailure,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import {
  addShippingMethod,
  deleteShippingMethod,
  findCart,
} from './checkoutHttpApi.ts';
import { storeDelivery } from './storeDelivery.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const CART_ID_FIXTURE: string = CheckoutFixtures.cartWithAddress.id;
const NOT_AVAILABLE_FIXTURE: HttpApiFailure = {
  code: 'shipping-option-not-available',
  isSuccess: false,
};
const SHIPPING_OPTION_IDS_FIXTURE: string[] = [
  CheckoutFixtures.standardShippingOption.id,
  CheckoutFixtures.chairShippingOption.id,
];

interface StoreDeliveryFixture {
  additions: HttpApiResult<undefined>[];
  cart: HttpApiResult<Cart>;
  deletion?: HttpApiResult<undefined>;
}

async function callWith({
  additions,
  cart,
  deletion,
}: StoreDeliveryFixture): Promise<unknown> {
  (findCart as Mock<typeof findCart>).mockResolvedValueOnce(cart);

  if (deletion !== undefined) {
    (deleteShippingMethod as Mock).mockResolvedValueOnce(deletion);
  }

  for (const addition of additions) {
    (addShippingMethod as Mock).mockResolvedValueOnce(addition);
  }

  return storeDelivery(
    ACCESS_TOKEN_FIXTURE,
    CART_ID_FIXTURE,
    SHIPPING_OPTION_IDS_FIXTURE,
  );
}

function listAddedOptionIds(): unknown[] {
  return (addShippingMethod as Mock).mock.calls.map(
    ([, , shippingOptionId]: unknown[]): unknown => shippingOptionId,
  );
}

describe(storeDelivery, () => {
  afterAll(() => {
    vitest.resetAllMocks();
  });

  describe('when called, and findCart() resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await callWith({
        additions: [],
        cart: HttpApiResultFixtures.anyFailure,
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should change nothing, and return the failure', () => {
      expect(addShippingMethod).not.toHaveBeenCalled();
      expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
    });
  });

  describe('when called, and every option is added', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await callWith({
        additions: [
          HttpApiResultFixtures.withNoValue,
          HttpApiResultFixtures.withNoValue,
        ],
        cart: {
          isSuccess: true,
          value: CheckoutFixtures.cartWithOneOfTwoDeliveries,
        },
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should add one after another, and delete nothing', () => {
      expect(listAddedOptionIds()).toStrictEqual(SHIPPING_OPTION_IDS_FIXTURE);
      expect(deleteShippingMethod).not.toHaveBeenCalled();
    });

    it('should return a success', () => {
      expect(result).toStrictEqual({ isSuccess: true, value: undefined });
    });
  });

  describe.each<[string, HttpApiResult<undefined>[], string[]]>([
    [
      'the first option is refused',
      [NOT_AVAILABLE_FIXTURE],
      [CheckoutFixtures.standardShippingOption.id],
    ],
    [
      'the second option is refused',
      [HttpApiResultFixtures.withNoValue, NOT_AVAILABLE_FIXTURE],
      SHIPPING_OPTION_IDS_FIXTURE,
    ],
  ])(
    'when called, and %s',
    (
      _: string,
      additionsFixture: HttpApiResult<undefined>[],
      expectedOptionIds: string[],
    ) => {
      let result: unknown;

      beforeAll(async () => {
        result = await callWith({
          additions: additionsFixture,
          cart: { isSuccess: true, value: CheckoutFixtures.cartWithAddress },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should stop there, and keep what was added before', () => {
        expect(listAddedOptionIds()).toStrictEqual(expectedOptionIds);
        expect(deleteShippingMethod).not.toHaveBeenCalled();
      });

      it('should return the failure', () => {
        expect(result).toStrictEqual(NOT_AVAILABLE_FIXTURE);
      });
    },
  );

  describe.each<
    [string, HttpApiResult<undefined>, string[], HttpApiResult<undefined>]
  >([
    [
      'it is deleted',
      HttpApiResultFixtures.withNoValue,
      SHIPPING_OPTION_IDS_FIXTURE,
      { isSuccess: true, value: undefined },
    ],
    [
      'it is already gone',
      { code: 'cart-shipping-method-not-found', isSuccess: false },
      SHIPPING_OPTION_IDS_FIXTURE,
      { isSuccess: true, value: undefined },
    ],
    [
      'it cannot be deleted',
      HttpApiResultFixtures.anyFailure,
      [],
      HttpApiResultFixtures.anyFailure,
    ],
  ])(
    'when called, and the cart has a shipping method that no item needs, and %s',
    (
      _: string,
      deletionFixture: HttpApiResult<undefined>,
      expectedOptionIds: string[],
      expectedResult: HttpApiResult<undefined>,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        result = await callWith({
          additions: expectedOptionIds.map(
            (): HttpApiResult<undefined> => HttpApiResultFixtures.withNoValue,
          ),
          cart: {
            isSuccess: true,
            value: CheckoutFixtures.cartWithUnusedDelivery,
          },
          deletion: deletionFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should delete only that one, before it adds the options', () => {
        expect(deleteShippingMethod).toHaveBeenCalledExactlyOnceWith(
          ACCESS_TOKEN_FIXTURE,
          CART_ID_FIXTURE,
          CheckoutFixtures.unusedShippingMethod.id,
        );
        expect(listAddedOptionIds()).toStrictEqual(expectedOptionIds);
      });

      it('should return the outcome', () => {
        expect(result).toStrictEqual(expectedResult);
      });
    },
  );
});
