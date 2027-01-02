import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../environment/server/readWebEnvironment.ts'), () => ({
  readWebEnvironment: vitest.fn(),
}));
vitest.mock(import('../../http/api/deleteFromHttpApi.ts'), () => ({
  deleteFromHttpApi: vitest.fn(),
}));
vitest.mock(import('../../http/api/getFromHttpApi.ts'), () => ({
  getFromHttpApi: vitest.fn(),
}));
vitest.mock(import('../../http/api/patchToHttpApi.ts'), () => ({
  patchToHttpApi: vitest.fn(),
}));
vitest.mock(import('../../http/api/postToHttpApi.ts'), () => ({
  postToHttpApi: vitest.fn(),
}));

import { type CartAddress, type CartPage } from '@pimiento/backend-http';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import {
  addShippingMethod,
  deleteShippingMethod,
  findCart,
  listLastCarts,
  listShippingOptions,
  updateAddresses,
} from './checkoutHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const CART_ID_FIXTURE: string = CartFixtures.any.id;
const CART_PATH_FIXTURE: string = `/v1/carts/${CART_ID_FIXTURE}`;
const HTTP_API_URL_FIXTURE: string = WebEnvironmentFixtures.any.httpApiUrl;

describe('checkoutHttpApi', () => {
  beforeAll(() => {
    (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValue(
      WebEnvironmentFixtures.any,
    );
  });

  describe(addShippingMethod, () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (postToHttpApi as Mock).mockResolvedValueOnce(
          HttpApiResultFixtures.withNoValue,
        );

        result = await addShippingMethod(
          ACCESS_TOKEN_FIXTURE,
          CART_ID_FIXTURE,
          CheckoutFixtures.standardShippingOption.id,
        );
      });

      afterAll(() => {
        (postToHttpApi as Mock).mockClear();
      });

      it('should send the shipping option', () => {
        expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
          HTTP_API_URL_FIXTURE,
          `${CART_PATH_FIXTURE}/shipping-methods`,
          { shippingOptionId: CheckoutFixtures.standardShippingOption.id },
          BEARER_HEADERS_FIXTURE,
        );
      });

      it('should return the result', () => {
        expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
      });
    });
  });

  describe(deleteShippingMethod, () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (deleteFromHttpApi as Mock).mockResolvedValueOnce(
          HttpApiResultFixtures.withNoValue,
        );

        result = await deleteShippingMethod(
          ACCESS_TOKEN_FIXTURE,
          CART_ID_FIXTURE,
          CheckoutFixtures.unusedShippingMethod.id,
        );
      });

      afterAll(() => {
        (deleteFromHttpApi as Mock).mockClear();
      });

      it('should delete the shipping method of the cart', () => {
        expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          HTTP_API_URL_FIXTURE,
          `${CART_PATH_FIXTURE}/shipping-methods/${CheckoutFixtures.unusedShippingMethod.id}`,
          BEARER_HEADERS_FIXTURE,
        );
      });

      it('should return the result', () => {
        expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
      });
    });
  });

  describe(findCart, () => {
    describe.each<[string, HttpApiResult<CartPage>, HttpApiResult<unknown>]>([
      [
        'the cart',
        { isSuccess: true, value: CartFixtures.anyPage },
        { isSuccess: true, value: CartFixtures.any },
      ],
      [
        'an empty page',
        { isSuccess: true, value: { ...CartFixtures.anyPage, items: [] } },
        { code: 'cart-not-found', isSuccess: false },
      ],
      [
        'a failure',
        HttpApiResultFixtures.anyFailure,
        HttpApiResultFixtures.anyFailure,
      ],
    ])(
      'when called, and getFromHttpApi() resolves %s',
      (
        _: string,
        pageResultFixture: HttpApiResult<CartPage>,
        expectedResult: HttpApiResult<unknown>,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          (getFromHttpApi as Mock).mockResolvedValueOnce(pageResultFixture);

          result = await findCart(ACCESS_TOKEN_FIXTURE, CART_ID_FIXTURE);
        });

        afterAll(() => {
          (getFromHttpApi as Mock).mockClear();
        });

        it('should ask for the cart by its identifier', () => {
          expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
            HTTP_API_URL_FIXTURE,
            `/v1/carts?ids=${CART_ID_FIXTURE}`,
            BEARER_HEADERS_FIXTURE,
          );
        });

        it('should return the cart, or else a failure', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      },
    );
  });

  describe(listLastCarts, () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (getFromHttpApi as Mock).mockResolvedValueOnce({
          isSuccess: true,
          value: CartFixtures.anyPage,
        });

        result = await listLastCarts(ACCESS_TOKEN_FIXTURE);
      });

      afterAll(() => {
        (getFromHttpApi as Mock).mockClear();
      });

      it('should ask for 10 carts, open and completed', () => {
        expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          HTTP_API_URL_FIXTURE,
          '/v1/carts?pageSize=10',
          BEARER_HEADERS_FIXTURE,
        );
      });

      it('should return the carts', () => {
        expect(result).toStrictEqual({
          isSuccess: true,
          value: [CartFixtures.any],
        });
      });
    });
  });

  describe(listShippingOptions, () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (getFromHttpApi as Mock).mockResolvedValueOnce({
          isSuccess: true,
          value: {
            items: [CheckoutFixtures.standardShippingOption],
            page: 1,
            pageSize: 50,
          },
        });

        result = await listShippingOptions(
          ACCESS_TOKEN_FIXTURE,
          CART_ID_FIXTURE,
        );
      });

      afterAll(() => {
        (getFromHttpApi as Mock).mockClear();
      });

      it('should ask for the options of the cart', () => {
        expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          HTTP_API_URL_FIXTURE,
          `${CART_PATH_FIXTURE}/shipping-options?page=1&pageSize=50`,
          BEARER_HEADERS_FIXTURE,
        );
      });

      it('should return every option', () => {
        expect(result).toStrictEqual({
          isSuccess: true,
          value: [CheckoutFixtures.standardShippingOption],
        });
      });
    });
  });

  describe(updateAddresses, () => {
    describe.each<[string, CartAddress | null]>([
      ['a billing address', CheckoutFixtures.bilbaoAddress],
      ['no billing address', null],
    ])('having %s', (_: string, billingAddressFixture: CartAddress | null) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          (patchToHttpApi as Mock).mockResolvedValueOnce(
            HttpApiResultFixtures.withNoValue,
          );

          result = await updateAddresses(
            ACCESS_TOKEN_FIXTURE,
            CART_ID_FIXTURE,
            CartFixtures.anyAddress,
            billingAddressFixture,
          );
        });

        afterAll(() => {
          (patchToHttpApi as Mock).mockClear();
        });

        it('should send both in one request', () => {
          expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
            HTTP_API_URL_FIXTURE,
            CART_PATH_FIXTURE,
            {
              billingAddress: billingAddressFixture,
              shippingAddress: CartFixtures.anyAddress,
            },
            BEARER_HEADERS_FIXTURE,
          );
        });

        it('should return the result', () => {
          expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
        });
      });
    });
  });
});
