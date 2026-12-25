import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./productOptionHttpApi.ts'), () => ({
  searchProductOptions: vitest.fn(),
}));

import { type Product, type ProductOptionPage } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { listOptionsOfProduct } from './listOptionsOfProduct.ts';
import { searchProductOptions } from './productOptionHttpApi.ts';

const PRODUCT_FIXTURE: Product = {
  ...ProductFixtures.any,
  options: [
    { optionId: ProductOptionFixtures.withTitleSize.id, valueIds: [] },
    { optionId: ProductOptionFixtures.any.id, valueIds: [] },
  ],
};

describe(listOptionsOfProduct, () => {
  describe('having a product without options', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await listOptionsOfProduct(
          SessionFixtures.any.accessToken,
          ProductFixtures.withNoOptionalFields,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call searchProductOptions()', () => {
        expect(searchProductOptions).not.toHaveBeenCalled();
      });

      it('should return no options', () => {
        expect(result).toStrictEqual({ isSuccess: true, value: [] });
      });
    });
  });

  describe('having a product with options', () => {
    describe.each<[string, HttpApiResult<ProductOptionPage>, unknown]>([
      [
        'the options in another order',
        {
          isSuccess: true,
          value: {
            items: [
              ProductOptionFixtures.any,
              ProductOptionFixtures.withTitleSize,
            ],
            page: 1,
            pageSize: 50,
          },
        },
        {
          isSuccess: true,
          value: [
            ProductOptionFixtures.withTitleSize,
            ProductOptionFixtures.any,
          ],
        },
      ],
      [
        'a failure',
        HttpApiResultFixtures.anyFailure,
        HttpApiResultFixtures.anyFailure,
      ],
    ])(
      'when called, and searchProductOptions() resolves %s',
      (
        _: string,
        searchResultFixture: HttpApiResult<ProductOptionPage>,
        expected: unknown,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          (
            searchProductOptions as Mock<typeof searchProductOptions>
          ).mockResolvedValueOnce(searchResultFixture);

          result = await listOptionsOfProduct(
            SessionFixtures.any.accessToken,
            PRODUCT_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call searchProductOptions() with the ids', () => {
          expect(searchProductOptions).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            PRODUCT_FIXTURE.storeId,
            {
              ids: [
                ProductOptionFixtures.withTitleSize.id,
                ProductOptionFixtures.any.id,
              ],
              page: 1,
              pageSize: 50,
            },
          );
        });

        it('should return the options in the order of the product', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });
});
