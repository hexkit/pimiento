import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../countries/server/listStoreCountries.ts'), () => ({
  listStoreCountries: vitest.fn(),
}));
vitest.mock(import('./checkoutHttpApi.ts'), () => ({
  findCart: vitest.fn(),
  listLastCarts: vitest.fn(),
  listShippingOptions: vitest.fn(),
}));

import {
  type Cart,
  type CartAddress,
  type StoreCountry,
} from '@pimiento/backend-http';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { StoreCountryFixtures } from '../../countries/fixtures/StoreCountryFixtures.ts';
import { listStoreCountries } from '../../countries/server/listStoreCountries.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { type CheckoutStep } from '../models/CheckoutStep.ts';
import {
  findCart,
  listLastCarts,
  listShippingOptions,
} from './checkoutHttpApi.ts';
import { getCheckout } from './getCheckout.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;

async function callWithCart(
  cartResult: HttpApiResult<Cart>,
  step?: CheckoutStep,
): Promise<unknown> {
  (findCart as Mock<typeof findCart>).mockResolvedValueOnce(cartResult);

  return getCheckout(ACCESS_TOKEN_FIXTURE, CartFixtures.any.id, step);
}

function mockStoreCountries(
  storeCountriesResult: HttpApiResult<StoreCountry[]>,
): void {
  (listStoreCountries as Mock<typeof listStoreCountries>).mockResolvedValueOnce(
    storeCountriesResult,
  );
}

describe(getCheckout, () => {
  describe.each<[string, HttpApiResult<Cart>, HttpApiResult<unknown>]>([
    [
      'a failure',
      HttpApiResultFixtures.anyFailure,
      HttpApiResultFixtures.anyFailure,
    ],
    [
      'a completed cart',
      {
        isSuccess: true,
        value: {
          ...CheckoutFixtures.cartWithDelivery,
          completedAt: '2026-12-31T10:00:00.000Z',
        },
      },
      { code: 'cart-not-found', isSuccess: false },
    ],
    [
      'a cart whose store is gone',
      { isSuccess: true, value: CartFixtures.withStoreGone },
      { code: 'cart-not-found', isSuccess: false },
    ],
  ])(
    'when called, and findCart() resolves %s',
    (
      _: string,
      cartResultFixture: HttpApiResult<Cart>,
      expectedResult: HttpApiResult<unknown>,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        result = await callWithCart(cartResultFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should ask for the cart', () => {
        expect(findCart).toHaveBeenCalledExactlyOnceWith(
          ACCESS_TOKEN_FIXTURE,
          CartFixtures.any.id,
        );
      });

      it('should return a failure', () => {
        expect(result).toStrictEqual(expectedResult);
      });
    },
  );

  describe.each<[string, HttpApiResult<Cart[]>, CartAddress | undefined]>([
    [
      'a cart with an address in the country',
      { isSuccess: true, value: [CartFixtures.withShippingAddress] },
      CartFixtures.anyAddress,
    ],
    ['a failure', HttpApiResultFixtures.anyFailure, undefined],
  ])(
    'when called, and findCart() resolves a cart without an address, and listLastCarts() resolves %s',
    (
      _: string,
      lastCartsResultFixture: HttpApiResult<Cart[]>,
      expectedAddress: CartAddress | undefined,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (listLastCarts as Mock<typeof listLastCarts>).mockResolvedValueOnce(
          lastCartsResultFixture,
        );
        mockStoreCountries({
          isSuccess: true,
          value: StoreCountryFixtures.anyList,
        });

        result = await callWithCart({
          isSuccess: true,
          value: CartFixtures.any,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should open the address, with a suggestion if there is one', () => {
        expect(result).toStrictEqual({
          isSuccess: true,
          value: {
            canChangeCountry: true,
            cart: CartFixtures.any,
            openSection: 'address',
            storeName: StoreFixtures.any.name,
            suggestedAddress: expectedAddress,
          },
        });
      });
    },
  );

  describe('having the step of the address', () => {
    describe.each<[string, HttpApiResult<StoreCountry[]>, boolean]>([
      [
        'several countries',
        { isSuccess: true, value: StoreCountryFixtures.anyList },
        true,
      ],
      [
        'only the country of the cart',
        { isSuccess: true, value: [StoreCountryFixtures.any] },
        false,
      ],
      ['a failure', HttpApiResultFixtures.anyFailure, true],
    ])(
      'when called, and findCart() resolves a cart with an address, and listStoreCountries() resolves %s',
      (
        _: string,
        storeCountriesResultFixture: HttpApiResult<StoreCountry[]>,
        expectedCanChangeCountry: boolean,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          mockStoreCountries(storeCountriesResultFixture);

          result = await callWithCart(
            { isSuccess: true, value: CheckoutFixtures.cartWithAddress },
            'address',
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask for the countries of the store', () => {
          expect(listStoreCountries).toHaveBeenCalledExactlyOnceWith(
            StoreFixtures.any.id,
          );
        });

        it('should open the address without a suggestion', () => {
          expect(listLastCarts).not.toHaveBeenCalled();
          expect(result).toStrictEqual({
            isSuccess: true,
            value: {
              canChangeCountry: expectedCanChangeCountry,
              cart: CheckoutFixtures.cartWithAddress,
              openSection: 'address',
              storeName: StoreFixtures.any.name,
              suggestedAddress: undefined,
            },
          });
        });
      },
    );
  });

  describe('when called, and findCart() resolves a cart without a delivery', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        listShippingOptions as Mock<typeof listShippingOptions>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await callWithCart({
        isSuccess: true,
        value: CheckoutFixtures.cartWithAddress,
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should open the delivery with what the shipping options answer', () => {
      expect(listShippingOptions).toHaveBeenCalledExactlyOnceWith(
        ACCESS_TOKEN_FIXTURE,
        CartFixtures.any.id,
      );
      expect(result).toStrictEqual({
        isSuccess: true,
        value: {
          cart: CheckoutFixtures.cartWithAddress,
          openSection: 'delivery',
          shippingOptionsResult: HttpApiResultFixtures.anyFailure,
          storeName: StoreFixtures.any.name,
        },
      });
    });
  });

  describe.each<[string, Cart, string]>([
    ['an item that cannot be bought', CartFixtures.withDeletedVariant, 'items'],
    ['nothing left to choose', CheckoutFixtures.cartWithDelivery, 'review'],
  ])(
    'when called, and findCart() resolves a cart with %s',
    (_: string, cartFixture: Cart, expectedSection: string) => {
      let result: unknown;

      beforeAll(async () => {
        result = await callWithCart({ isSuccess: true, value: cartFixture });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should ask for nothing else', () => {
        expect(listLastCarts).not.toHaveBeenCalled();
        expect(listShippingOptions).not.toHaveBeenCalled();
        expect(result).toStrictEqual({
          isSuccess: true,
          value: {
            cart: cartFixture,
            openSection: expectedSection,
            storeName: StoreFixtures.any.name,
          },
        });
      });
    },
  );
});
