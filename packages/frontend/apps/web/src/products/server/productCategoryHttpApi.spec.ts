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
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import {
  createProductCategory,
  deleteProductCategory,
  searchProductCategories,
  updateProductCategory,
} from './productCategoryHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const BEARER_HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: `Bearer ${ACCESS_TOKEN_FIXTURE}`,
};
const STORE_ID_FIXTURE: string = StoreFixtures.any.id;

describe(createProductCategory, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (postToHttpApi as Mock<typeof postToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductCategoryFixtures.any,
      });

      result = await createProductCategory(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        { name: ProductCategoryFixtures.any.name },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call postToHttpApi() with the creation and the bearer token', () => {
      expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/product-categories`,
        { name: ProductCategoryFixtures.any.name },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: ProductCategoryFixtures.any,
      });
    });
  });
});

describe(deleteProductCategory, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (
        deleteFromHttpApi as Mock<typeof deleteFromHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.withNoValue);

      result = await deleteProductCategory(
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
        `/v1/stores/${STORE_ID_FIXTURE}/product-categories/a%2Fb`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual(HttpApiResultFixtures.withNoValue);
    });
  });
});

describe(searchProductCategories, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductCategoryFixtures.anyPage,
      });

      result = await searchProductCategories(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        { page: 2, pageSize: 20 },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call getFromHttpApi() with the query and the bearer token', () => {
      expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/product-categories?page=2&pageSize=20`,
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: ProductCategoryFixtures.anyPage,
      });
    });
  });
});

describe(updateProductCategory, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        readWebEnvironment as Mock<typeof readWebEnvironment>
      ).mockResolvedValueOnce(WebEnvironmentFixtures.any);
      (patchToHttpApi as Mock<typeof patchToHttpApi>).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductCategoryFixtures.any,
      });

      result = await updateProductCategory(
        ACCESS_TOKEN_FIXTURE,
        STORE_ID_FIXTURE,
        ProductCategoryFixtures.any.id,
        { name: ProductCategoryFixtures.any.name },
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call patchToHttpApi() with the update and the bearer token', () => {
      expect(patchToHttpApi).toHaveBeenCalledExactlyOnceWith(
        WebEnvironmentFixtures.any.httpApiUrl,
        `/v1/stores/${STORE_ID_FIXTURE}/product-categories/${ProductCategoryFixtures.any.id}`,
        { name: ProductCategoryFixtures.any.name },
        BEARER_HEADERS_FIXTURE,
      );
    });

    it('should return the HttpApiResult', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: ProductCategoryFixtures.any,
      });
    });
  });
});
