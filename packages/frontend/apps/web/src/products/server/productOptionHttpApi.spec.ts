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

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import {
  createProductOption,
  deleteProductOption,
  searchProductOptions,
  updateProductOption,
} from './productOptionHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const STORE_ID_FIXTURE: string = StoreFixtures.any.id;

describe(createProductOption, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductOptionFixtures.any,
      });

      result = await createProductOption(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        { title: ProductOptionFixtures.any.title, values: ['Red'] },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the creation and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/product-options`,
        { title: ProductOptionFixtures.any.title, values: ['Red'] },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: ProductOptionFixtures.any,
      });
    });
  });
});

describe(deleteProductOption, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (
        deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteProductOption(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        'a/b',
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call deleteFromHttpApi() with the encoded path and the bearer token', () => {
      expect(deleteFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/product-options/a%2Fb`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(searchProductOptions, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductOptionFixtures.anyPage,
      });

      result = await searchProductOptions(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        { ids: ['a', 'b'], isExclusive: false, page: 1, pageSize: 50 },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with the query and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/product-options?ids=a&ids=b&isExclusive=false&page=1&pageSize=50`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: ProductOptionFixtures.anyPage,
      });
    });
  });
});

describe(updateProductOption, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (patchToHttpApi as Mock<typeof patchToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductOptionFixtures.any,
      });

      result = await updateProductOption(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        ProductOptionFixtures.any.id,
        { title: ProductOptionFixtures.any.title },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call patchToHttpApi() with the update and the bearer token', () => {
      expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/product-options/${ProductOptionFixtures.any.id}`,
        { title: ProductOptionFixtures.any.title },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: ProductOptionFixtures.any,
      });
    });
  });
});
