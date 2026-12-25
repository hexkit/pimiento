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
vitest.mock(import('../server/productHttpApi.ts'), () => ({
  searchProducts: vitest.fn(),
}));

import { type ProductPage } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { searchProducts } from '../server/productHttpApi.ts';
import { searchProductsByTitle } from './searchProductsByTitle.ts';

describe(searchProductsByTitle, () => {
  describe.each<[string, HttpApiResult<ProductPage>, unknown]>([
    [
      'a success',
      { isSuccess: true, value: ProductFixtures.anyPage },
      { isSuccess: true, value: [ProductFixtures.any] },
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
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (searchProducts as Mock<typeof searchProducts>).mockResolvedValueOnce(
          searchResultFixture,
        );

        result = await searchProductsByTitle(
          ProductFixtures.any.storeId,
          'wool',
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchProducts() for the first matches', () => {
        expect(searchProducts).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          ProductFixtures.any.storeId,
          { page: 1, pageSize: 5, titleLike: 'wool' },
        );
      });

      it('should return the products or the failure', () => {
        expect(result).toStrictEqual(expected);
      });
    },
  );
});
