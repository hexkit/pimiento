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
vitest.mock(import('../../http/api/getFromHttpApi.ts'), () => ({
  getFromHttpApi: vitest.fn(),
}));

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import {
  findPublishedProduct,
  listPublishedProductVariants,
} from './publishedProductHttpApi.ts';

const PRODUCTS_PATH: string = `/v1/stores/${PublishedProductFixtures.any.store.id}/published-products`;

describe('publishedProductHttpApi', () => {
  beforeAll(() => {
    (readWebEnvironment as Mock<typeof readWebEnvironment>).mockResolvedValue(
      WebEnvironmentFixtures.any,
    );
  });

  describe(findPublishedProduct, () => {
    describe.each<[string, HttpApiResult<unknown>, HttpApiResult<unknown>]>([
      [
        'the product',
        {
          isSuccess: true,
          value: {
            items: [PublishedProductFixtures.any],
            page: 1,
            pageSize: 5,
          },
        },
        { isSuccess: true, value: PublishedProductFixtures.any },
      ],
      [
        'an empty page',
        { isSuccess: true, value: { items: [], page: 1, pageSize: 5 } },
        { code: 'product-not-found', isSuccess: false },
      ],
      [
        'a failure',
        HttpApiResultFixtures.withCodeStoreNotFound,
        HttpApiResultFixtures.withCodeStoreNotFound,
      ],
    ])(
      'when called, and getFromHttpApi() resolves %s',
      (
        _: string,
        pageResultFixture: HttpApiResult<unknown>,
        expectedResult: HttpApiResult<unknown>,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce(
            pageResultFixture,
          );

          result = await findPublishedProduct(
            PublishedProductFixtures.any.store.id,
            PublishedProductFixtures.any.id,
          );
        });

        afterAll(() => {
          (getFromHttpApi as Mock<typeof getFromHttpApi>).mockClear();
        });

        it('should read the product without an access token', () => {
          expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
            WebEnvironmentFixtures.any.httpApiUrl,
            `${PRODUCTS_PATH}?ids=${PublishedProductFixtures.any.id}`,
          );
        });

        it('should return the product, or else a failure', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      },
    );
  });

  describe(listPublishedProductVariants, () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (getFromHttpApi as Mock<typeof getFromHttpApi>).mockResolvedValueOnce({
          isSuccess: true,
          value: {
            items: PublishedProductFixtures.anyVariants,
            page: 1,
            pageSize: 50,
          },
        });

        result = await listPublishedProductVariants(
          PublishedProductFixtures.any.store.id,
          PublishedProductFixtures.any.id,
        );
      });

      afterAll(() => {
        (getFromHttpApi as Mock<typeof getFromHttpApi>).mockClear();
      });

      it('should read the variants without an access token', () => {
        expect(getFromHttpApi).toHaveBeenCalledExactlyOnceWith(
          WebEnvironmentFixtures.any.httpApiUrl,
          `${PRODUCTS_PATH}/${PublishedProductFixtures.any.id}/variants?page=1&pageSize=50`,
        );
      });

      it('should return every variant', () => {
        expect(result).toStrictEqual({
          isSuccess: true,
          value: PublishedProductFixtures.anyVariants,
        });
      });
    });
  });
});
