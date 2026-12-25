import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./productHttpApi.ts'), () => ({
  searchProducts: vitest.fn(),
}));

import { type ProductPage } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { findProduct } from './findProduct.ts';
import { searchProducts } from './productHttpApi.ts';

describe(findProduct, () => {
  describe.each<[string, HttpApiResult<ProductPage>, unknown]>([
    [
      'the product',
      { isSuccess: true, value: ProductFixtures.anyPage },
      { isSuccess: true, value: ProductFixtures.any },
    ],
    [
      'no product',
      { isSuccess: true, value: { items: [], page: 1, pageSize: 1 } },
      { code: 'product-not-found', isSuccess: false },
    ],
    [
      'a failure',
      HttpApiResultFixtures.anyFailure,
      HttpApiResultFixtures.anyFailure,
    ],
  ])(
    'when called, and searchProducts() resolves %s',
    (
      _: string,
      searchResultFixture: HttpApiResult<ProductPage>,
      expected: unknown,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (searchProducts as Mock<typeof searchProducts>).mockResolvedValueOnce(
          searchResultFixture,
        );

        result = await findProduct(
          SessionFixtures.any.accessToken,
          ProductFixtures.any.storeId,
          ProductFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchProducts() with the id', () => {
        expect(searchProducts).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          ProductFixtures.any.storeId,
          { ids: [ProductFixtures.any.id], page: 1, pageSize: 1 },
        );
      });

      it('should return the result', () => {
        expect(result).toStrictEqual(expected);
      });
    },
  );
});
