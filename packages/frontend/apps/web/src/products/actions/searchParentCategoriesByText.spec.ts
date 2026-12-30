import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/productCategoryHttpApi.ts'), () => ({
  searchProductCategories: vitest.fn(),
}));

import { type ProductCategoryPage } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { searchProductCategories } from '../server/productCategoryHttpApi.ts';
import { searchParentCategoriesByText } from './searchParentCategoriesByText.ts';

describe(searchParentCategoriesByText, () => {
  describe.each<[string, HttpApiResult<ProductCategoryPage>, unknown]>([
    [
      'a page',
      {
        isSuccess: true,
        value: {
          items: [
            ProductCategoryFixtures.any,
            ProductCategoryFixtures.withParentCategoryIdAny,
          ],
          page: 2,
          pageSize: 10,
        },
      },
      {
        isSuccess: true,
        value: {
          items: [
            {
              id: ProductCategoryFixtures.any.id,
              isPossibleParent: true,
              label: 'Clothing',
            },
            {
              id: ProductCategoryFixtures.withParentCategoryIdAny.id,
              isPossibleParent: false,
              label: 'Clothing / Sweaters',
            },
          ],
          page: 2,
          pageSize: 10,
        },
      },
    ],
    [
      'a failure',
      HttpApiResultFixtures.anyFailure,
      HttpApiResultFixtures.anyFailure,
    ],
  ])(
    'when called, and searchProductCategories() resolves %s',
    (
      _: string,
      searchResultFixture: HttpApiResult<ProductCategoryPage>,
      expected: unknown,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (
          searchProductCategories as Mock<typeof searchProductCategories>
        ).mockResolvedValueOnce(searchResultFixture);

        result = await searchParentCategoriesByText(
          'store-id',
          ProductCategoryFixtures.withParentCategoryIdAny.id,
          'clo',
          2,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchProductCategories() with the session token', () => {
        expect(searchProductCategories).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          'store-id',
          { nameLike: 'clo', page: 2, pageSize: 10 },
        );
      });

      it('should return the result', () => {
        expect(result).toStrictEqual(expected);
      });
    },
  );
});
