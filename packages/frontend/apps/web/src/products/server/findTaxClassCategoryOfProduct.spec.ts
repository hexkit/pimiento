import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./productCategoryHttpApi.ts'), () => ({
  searchProductCategories: vitest.fn(),
}));

import { type ProductCategoryPage } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { findTaxClassCategoryOfProduct } from './findTaxClassCategoryOfProduct.ts';
import { searchProductCategories } from './productCategoryHttpApi.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;

describe(findTaxClassCategoryOfProduct, () => {
  describe('having a product without an effective tax class', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await findTaxClassCategoryOfProduct(
          ACCESS_TOKEN_FIXTURE,
          ProductFixtures.withNoOptionalFields,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call searchProductCategories()', () => {
        expect(searchProductCategories).not.toHaveBeenCalled();
      });

      it('should return no category', () => {
        expect(result).toStrictEqual({ isSuccess: true, value: undefined });
      });
    });
  });

  describe('having a product with an effective tax class', () => {
    describe.each<[string, HttpApiResult<ProductCategoryPage>, unknown]>([
      [
        'a success',
        { isSuccess: true, value: ProductCategoryFixtures.anyPage },
        { isSuccess: true, value: ProductCategoryFixtures.any },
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
            searchProductCategories as Mock<typeof searchProductCategories>
          ).mockResolvedValueOnce(searchResultFixture);

          result = await findTaxClassCategoryOfProduct(
            ACCESS_TOKEN_FIXTURE,
            ProductFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should read only the category the tax class comes from', () => {
          expect(searchProductCategories).toHaveBeenCalledExactlyOnceWith(
            ACCESS_TOKEN_FIXTURE,
            ProductFixtures.any.storeId,
            { ids: [ProductCategoryFixtures.any.id], page: 1, pageSize: 1 },
          );
        });

        it('should return the category or the failure', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });
});
