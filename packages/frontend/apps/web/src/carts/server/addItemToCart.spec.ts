import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./cartHttpApi.ts'), () => ({
  addCartItem: vitest.fn(),
  changeCartCountry: vitest.fn(),
  createCart: vitest.fn(),
  findOpenCart: vitest.fn(),
}));

import { type Cart } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import {
  type HttpApiFailure,
  type HttpApiFailureCode,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';
import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';
import { addItemToCart } from './addItemToCart.ts';
import {
  addCartItem,
  changeCartCountry,
  createCart,
  findOpenCart,
} from './cartHttpApi.ts';

interface Scenario {
  additionResult?: HttpApiResult<undefined>;
  agreement?: CartCountryAgreement;
  changeResult?: HttpApiResult<undefined>;
  claimResult?: HttpApiResult<boolean>;
  creationResult?: HttpApiResult<Cart>;
  openCartResults: HttpApiResult<Cart | undefined>[];
}

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const NO_CART_FIXTURE: HttpApiResult<undefined> =
  HttpApiResultFixtures.withNoValue;

function buildCartResult(cart: Cart): HttpApiResult<Cart> {
  return { isSuccess: true, value: cart };
}

function buildFailure(code: HttpApiFailureCode): HttpApiFailure {
  return { code, isSuccess: false };
}

describe(addItemToCart, () => {
  let claimMock: Mock<() => Promise<HttpApiResult<boolean>>>;

  async function run({
    additionResult = HttpApiResultFixtures.withNoValue,
    agreement = 'none',
    changeResult = HttpApiResultFixtures.withNoValue,
    claimResult = { isSuccess: true, value: true },
    creationResult = buildCartResult(CartFixtures.withNoItems),
    openCartResults,
  }: Scenario): Promise<HttpApiResult<CartAdditionOutcome>> {
    for (const openCartResult of openCartResults) {
      (findOpenCart as Mock<typeof findOpenCart>).mockResolvedValueOnce(
        openCartResult,
      );
    }

    claimMock.mockResolvedValueOnce(claimResult);
    (createCart as Mock<typeof createCart>).mockResolvedValueOnce(
      creationResult,
    );
    (changeCartCountry as Mock<typeof changeCartCountry>).mockResolvedValueOnce(
      changeResult,
    );
    (addCartItem as Mock<typeof addCartItem>).mockResolvedValueOnce(
      additionResult,
    );

    return addItemToCart(ACCESS_TOKEN_FIXTURE, {
      agreement,
      choice: CartFixtures.anyChoice,
      claim: claimMock,
    });
  }

  beforeAll(() => {
    claimMock = vitest.fn();
  });

  describe('when called, and the cart is for the same country', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await run({
        openCartResults: [buildCartResult(CartFixtures.withShippingAddress)],
      });
    });

    afterAll(() => {
      vitest.resetAllMocks();
    });

    it('should look for the cart of the store', () => {
      expect(findOpenCart).toHaveBeenCalledExactlyOnceWith(
        ACCESS_TOKEN_FIXTURE,
        CartFixtures.anyChoice.storeId,
      );
    });

    it('should only add the item', () => {
      expect(createCart).not.toHaveBeenCalled();
      expect(changeCartCountry).not.toHaveBeenCalled();
      expect(addCartItem).toHaveBeenCalledExactlyOnceWith(
        ACCESS_TOKEN_FIXTURE,
        CartFixtures.any.id,
        CartFixtures.anyChoice,
      );
    });

    it('should return that it was added', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: { status: 'added' },
      });
    });
  });

  describe('when called, and there is no cart', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await run({ openCartResults: [NO_CART_FIXTURE] });
    });

    afterAll(() => {
      vitest.resetAllMocks();
    });

    it('should create one for the country, and add the item', () => {
      expect(createCart).toHaveBeenCalledExactlyOnceWith(
        ACCESS_TOKEN_FIXTURE,
        CartFixtures.anyChoice.storeId,
        'PT',
      );
      expect(addCartItem).toHaveBeenCalledTimes(1);
    });

    it('should return that it was added', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: { status: 'added' },
      });
    });
  });

  describe('when called, and another tab creates the cart first', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await run({
        creationResult: buildFailure('cart-already-open'),
        openCartResults: [NO_CART_FIXTURE, buildCartResult(CartFixtures.any)],
      });
    });

    afterAll(() => {
      vitest.resetAllMocks();
    });

    it('should add the item to the cart of the other tab', () => {
      expect(createCart).toHaveBeenCalledTimes(1);
      expect(addCartItem).toHaveBeenCalledTimes(1);
      expect(result).toStrictEqual({
        isSuccess: true,
        value: { status: 'added' },
      });
    });
  });

  describe('when called, and another tab creates the cart first, for another country', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await run({
        creationResult: buildFailure('cart-already-open'),
        openCartResults: [
          NO_CART_FIXTURE,
          buildCartResult(CartFixtures.withCountryUs),
        ],
      });
    });

    afterAll(() => {
      vitest.resetAllMocks();
    });

    it('should add nothing, and ask', () => {
      expect(addCartItem).not.toHaveBeenCalled();
      expect(result).toStrictEqual({
        isSuccess: true,
        value: {
          question: { cartCountryCode: 'US', isShippingAddressRemoved: false },
          status: 'question',
        },
      });
    });
  });

  describe.each<[string, Cart, CartCountryAgreement, boolean]>([
    ['a cart for another country', CartFixtures.withCountryUs, 'none', false],
    [
      'a cart for another country that got an address after the question',
      CartFixtures.withCountryUsAndShippingAddress,
      'country',
      true,
    ],
  ])(
    'when called, and there is %s',
    (
      _: string,
      cartFixture: Cart,
      agreementFixture: CartCountryAgreement,
      expectedIsShippingAddressRemoved: boolean,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        result = await run({
          agreement: agreementFixture,
          openCartResults: [buildCartResult(cartFixture)],
        });
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should claim and change nothing', () => {
        expect(claimMock).not.toHaveBeenCalled();
        expect(changeCartCountry).not.toHaveBeenCalled();
        expect(addCartItem).not.toHaveBeenCalled();
      });

      it('should ask', () => {
        expect(result).toStrictEqual({
          isSuccess: true,
          value: {
            question: {
              cartCountryCode: 'US',
              isShippingAddressRemoved: expectedIsShippingAddressRemoved,
            },
            status: 'question',
          },
        });
      });
    },
  );

  describe.each<[string, Cart, CartCountryAgreement, boolean]>([
    ['no address', CartFixtures.withCountryUs, 'country', false],
    [
      'an address',
      CartFixtures.withCountryUsAndShippingAddress,
      'country-and-address',
      true,
    ],
  ])(
    'when called, and the shopper agrees to change a cart with %s',
    (
      _: string,
      cartFixture: Cart,
      agreementFixture: CartCountryAgreement,
      expectedIsShippingAddressRemoved: boolean,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        result = await run({
          agreement: agreementFixture,
          openCartResults: [buildCartResult(cartFixture)],
        });
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should change the country before it adds the item', () => {
        expect(changeCartCountry).toHaveBeenCalledExactlyOnceWith(
          ACCESS_TOKEN_FIXTURE,
          CartFixtures.any.id,
          'PT',
          expectedIsShippingAddressRemoved,
        );
        expect(changeCartCountry).toHaveBeenCalledBefore(addCartItem as Mock);
      });

      it('should return that it was added', () => {
        expect(result).toStrictEqual({
          isSuccess: true,
          value: { status: 'added' },
        });
      });
    },
  );

  describe('when called, and the store does not serve the country', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await run({
        agreement: 'country',
        changeResult: buildFailure('country-not-served'),
        openCartResults: [buildCartResult(CartFixtures.withCountryUs)],
      });
    });

    afterAll(() => {
      vitest.resetAllMocks();
    });

    it('should add nothing, and return the failure', () => {
      expect(addCartItem).not.toHaveBeenCalled();
      expect(result).toStrictEqual(buildFailure('country-not-served'));
    });
  });

  describe('when called, and the cart gets an address before its country changes', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await run({
        agreement: 'country',
        changeResult: buildFailure('cart-country-mismatch'),
        openCartResults: [
          buildCartResult(CartFixtures.withCountryUs),
          buildCartResult(CartFixtures.withCountryUsAndShippingAddress),
        ],
      });
    });

    afterAll(() => {
      vitest.resetAllMocks();
    });

    it('should add nothing, and ask about the address', () => {
      expect(addCartItem).not.toHaveBeenCalled();
      expect(result).toStrictEqual({
        isSuccess: true,
        value: {
          question: { cartCountryCode: 'US', isShippingAddressRemoved: true },
          status: 'question',
        },
      });
    });
  });

  describe('when called, and the country changes before the addition', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await run({
        additionResult: buildFailure('cart-country-changed'),
        openCartResults: [
          buildCartResult(CartFixtures.any),
          buildCartResult(CartFixtures.withCountryUs),
        ],
      });
    });

    afterAll(() => {
      vitest.resetAllMocks();
    });

    it('should ask about the new country', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: {
          question: { cartCountryCode: 'US', isShippingAddressRemoved: false },
          status: 'question',
        },
      });
    });
  });

  describe.each<[string, HttpApiResult<Cart | undefined>]>([
    ['cannot be read again', buildFailure('service-unavailable')],
    ['is gone', NO_CART_FIXTURE],
    ['is for the country again', buildCartResult(CartFixtures.any)],
  ])(
    'when called, and the country changes before the addition, and then the cart %s',
    (_: string, secondResultFixture: HttpApiResult<Cart | undefined>) => {
      let result: unknown;

      beforeAll(async () => {
        result = await run({
          additionResult: buildFailure('cart-country-changed'),
          openCartResults: [
            buildCartResult(CartFixtures.any),
            secondResultFixture,
          ],
        });
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should return that the country changed', () => {
        expect(result).toStrictEqual(buildFailure('cart-country-changed'));
      });
    },
  );

  describe.each<[HttpApiFailureCode]>([
    ['internal-error'],
    ['service-unavailable'],
    ['unreachable'],
  ])(
    'when called, and the addition answers %s',
    (codeFixture: HttpApiFailureCode) => {
      let result: unknown;

      beforeAll(async () => {
        result = await run({
          additionResult: buildFailure(codeFixture),
          openCartResults: [buildCartResult(CartFixtures.any)],
        });
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should not try again', () => {
        expect(addCartItem).toHaveBeenCalledTimes(1);
      });

      it('should return that the addition is in doubt', () => {
        expect(result).toStrictEqual({
          isSuccess: true,
          value: { failureCode: 'addition-in-doubt', status: 'failed' },
        });
      });
    },
  );

  describe.each<[string, Scenario, HttpApiFailure]>([
    [
      'the item is refused',
      {
        additionResult: buildFailure('product-variant-not-found'),
        openCartResults: [buildCartResult(CartFixtures.any)],
      },
      buildFailure('product-variant-not-found'),
    ],
    [
      'the creation is refused',
      {
        creationResult: buildFailure('store-not-found'),
        openCartResults: [NO_CART_FIXTURE],
      },
      buildFailure('store-not-found'),
    ],
    [
      'the cart of another tab cannot be read',
      {
        creationResult: buildFailure('cart-already-open'),
        openCartResults: [NO_CART_FIXTURE, buildFailure('unreachable')],
      },
      buildFailure('unreachable'),
    ],
    [
      'the cart of another tab is gone',
      {
        creationResult: buildFailure('cart-already-open'),
        openCartResults: [NO_CART_FIXTURE, NO_CART_FIXTURE],
      },
      buildFailure('cart-changed'),
    ],
  ])(
    'when called, and %s',
    (_: string, scenarioFixture: Scenario, expectedResult: HttpApiFailure) => {
      let result: unknown;

      beforeAll(async () => {
        result = await run(scenarioFixture);
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should return the failure', () => {
        expect(result).toStrictEqual(expectedResult);
      });
    },
  );

  describe.each<
    [string, Partial<Scenario>, number, HttpApiResult<CartAdditionOutcome>]
  >([
    [
      'the cart cannot be read',
      { openCartResults: [buildFailure('service-unavailable')] },
      0,
      buildFailure('service-unavailable'),
    ],
    [
      'the item cannot be claimed',
      { claimResult: buildFailure('service-unavailable') },
      1,
      buildFailure('service-unavailable'),
    ],
    [
      'another request claimed the item',
      { claimResult: { isSuccess: true, value: false } },
      1,
      { isSuccess: true, value: { status: 'already-claimed' } },
    ],
  ])(
    'when called, and %s',
    (
      _: string,
      scenarioFixture: Partial<Scenario>,
      expectedClaims: number,
      expectedResult: HttpApiResult<CartAdditionOutcome>,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        result = await run({
          openCartResults: [NO_CART_FIXTURE],
          ...scenarioFixture,
        });
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should change nothing', () => {
        expect(claimMock).toHaveBeenCalledTimes(expectedClaims);
        expect(createCart).not.toHaveBeenCalled();
        expect(addCartItem).not.toHaveBeenCalled();
      });

      it('should return it', () => {
        expect(result).toStrictEqual(expectedResult);
      });
    },
  );
});
