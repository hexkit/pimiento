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

import { type Cart, type CartPage } from '@pimiento/backend-http';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import {
  addCartItem,
  changeCartCountry,
  createCart,
  deleteCartItem,
  findOpenCart,
  listOpenCarts,
  updateCartItemQuantity,
} from './cartHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const HTTP_API_URL_FIXTURE: string = WebEnvironmentFixtures.any.httpApiUrl;

describe(addCartItem, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (postToHttpApi as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.withNoValue,
      );

      result = await addCartItem(
        ACCESS_TOKEN_FIXTURE,
        CartFixtures.any.id,
        CartFixtures.anyChoice,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should send the variant, the quantity and the country', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        HTTP_API_URL_FIXTURE,
        `/v1/carts/${CartFixtures.any.id}/items`,
        {
          countryCode: 'PT',
          productVariantId: CartFixtures.anyChoice.productVariantId,
          quantity: 2,
        },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(createCart, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (postToHttpApi as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.withNoValue,
      );

      result = await createCart(
        ACCESS_TOKEN_FIXTURE,
        StoreFixtures.any.id,
        'PT',
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should send the store and the country', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        HTTP_API_URL_FIXTURE,
        '/v1/carts',
        { countryCode: 'PT', storeId: StoreFixtures.any.id },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(deleteCartItem, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (deleteFromHttpApi as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.withNoValue,
      );

      result = await deleteCartItem(
        ACCESS_TOKEN_FIXTURE,
        CartFixtures.any.id,
        CartFixtures.anyItem.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should delete the item', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        HTTP_API_URL_FIXTURE,
        `/v1/carts/${CartFixtures.any.id}/items/${CartFixtures.anyItem.id}`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(updateCartItemQuantity, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (patchToHttpApi as Mock).mockResolvedValueOnce(
        HttpApiResultFixtures.withNoValue,
      );

      result = await updateCartItemQuantity(
        ACCESS_TOKEN_FIXTURE,
        CartFixtures.any.id,
        CartFixtures.anyItem.id,
        4,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should send the quantity', () => {
      expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
        HTTP_API_URL_FIXTURE,
        `/v1/carts/${CartFixtures.any.id}/items/${CartFixtures.anyItem.id}`,
        { quantity: 4 },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the result', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(changeCartCountry, () => {
  describe.each<[string, boolean, object]>([
    ['a shipping address', true, { countryCode: 'ES', shippingAddress: null }],
    ['no shipping address', false, { countryCode: 'ES' }],
  ])(
    'having %s',
    (
      _: string,
      isShippingAddressRemovedFixture: boolean,
      expectedBody: object,
    ) => {
      describe('when called', () => {
        beforeAll(async () => {
          (
            readWebEnvironment as Mock<typeof readWebEnvironment>
          ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
          (patchToHttpApi as Mock).mockResolvedValueOnce(
            HttpApiResultFixtures.withNoValue,
          );

          await changeCartCountry(
            ACCESS_TOKEN_FIXTURE,
            CartFixtures.any.id,
            'ES',
            isShippingAddressRemovedFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send everything in one request', () => {
          expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
            HTTP_API_URL_FIXTURE,
            `/v1/carts/${CartFixtures.any.id}`,
            expectedBody,
            BEARER_HEADERS_FIXTURE,
          );
        });
      });
    },
  );
});

describe(findOpenCart, () => {
  describe.each<
    [string, HttpApiResult<CartPage>, HttpApiResult<Cart | undefined>]
  >([
    [
      'a page with a cart',
      { isSuccess: true, value: CartFixtures.anyPage },
      { isSuccess: true, value: CartFixtures.any },
    ],
    [
      'an empty page',
      { isSuccess: true, value: { ...CartFixtures.anyPage, items: [] } },
      { isSuccess: true, value: undefined },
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
      pageFixture: HttpApiResult<CartPage>,
      expectedResult: HttpApiResult<Cart | undefined>,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          readWebEnvironment as Mock<typeof readWebEnvironment>
        ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
        (getFromHttpApi as Mock).mockResolvedValueOnce(pageFixture);

        result = await findOpenCart(ACCESS_TOKEN_FIXTURE, StoreFixtures.any.id);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should ask for the open cart in the store', () => {
        expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          HTTP_API_URL_FIXTURE,
          `/v1/carts?isCompleted=false&pageSize=1&storeIds=${StoreFixtures.any.id}`,
          BEARER_HEADERS_FIXTURE,
        );
      });

      it('should return the cart, if any', () => {
        expect(result).toStrictEqual(expectedResult);
      });
    },
  );
});

describe(listOpenCarts, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (getFromHttpApi as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: CartFixtures.anyPage,
      });

      result = await listOpenCarts(ACCESS_TOKEN_FIXTURE, 2);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should ask for the page of the open carts', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        HTTP_API_URL_FIXTURE,
        '/v1/carts?isCompleted=false&page=2&pageSize=10',
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the page', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: CartFixtures.anyPage,
      });
    });
  });
});
