import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./productSearchApi.ts'), () => ({
  searchPublishedProducts: vitest.fn(),
}));

import {
  type ProductSearchResult,
  type ProductSearchResultPage,
} from '@pimiento/backend-http';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { searchPublishedProducts } from './productSearchApi.ts';
import { suggestProducts } from './suggestProducts.ts';

describe(suggestProducts, () => {
  describe.each<
    [
      string,
      HttpApiResult<ProductSearchResultPage>,
      HttpApiResult<ProductSearchResult[]>,
    ]
  >([
    [
      'a page',
      { isSuccess: true, value: SearchFixtures.anyPage },
      { isSuccess: true, value: [SearchFixtures.anyProduct] },
    ],
    [
      'a failure',
      HttpApiResultFixtures.anyFailure,
      HttpApiResultFixtures.anyFailure,
    ],
  ])(
    'when called, and searchPublishedProducts() resolves %s',
    (
      _: string,
      resultFixture: HttpApiResult<ProductSearchResultPage>,
      expected: HttpApiResult<ProductSearchResult[]>,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          searchPublishedProducts as Mock<typeof searchPublishedProducts>
        ).mockResolvedValueOnce(resultFixture);

        result = await suggestProducts(
          WebEnvironmentFixtures.any.publicHttpApiUrl,
          'shirt',
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should search the first 5 products', () => {
        expect(searchPublishedProducts).toHaveBeenCalledExactlyOnceWith(
          WebEnvironmentFixtures.any.publicHttpApiUrl,
          { pageSize: 5, text: 'shirt' },
        );
      });

      it('should return the products or the failure', () => {
        expect(result).toStrictEqual(expected);
      });
    },
  );
});
