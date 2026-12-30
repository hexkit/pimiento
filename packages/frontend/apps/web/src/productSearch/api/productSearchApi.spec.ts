import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../http/api/postToHttpApi.ts'), () => ({
  postToHttpApi: vitest.fn(),
}));

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { searchPublishedProducts } from './productSearchApi.ts';

describe(searchPublishedProducts, () => {
  describe.each<[string, string | undefined, string]>([
    ['no store', undefined, '/v1/stores/products/searches'],
    [
      'a store',
      StoreFixtures.any.id,
      `/v1/stores/${StoreFixtures.any.id}/products/searches`,
    ],
  ])(
    'having %s',
    (_: string, storeIdFixture: string | undefined, expectedPath: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          (postToHttpApi as Mock).mockResolvedValueOnce({
            isSuccess: true,
            value: SearchFixtures.anyPage,
          });

          result = await searchPublishedProducts(
            WebEnvironmentFixtures.any.httpApiUrl,
            { text: 'shirt' },
            storeIdFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should post the search', () => {
          expect(postToHttpApi).toHaveBeenCalledExactlyOnceWith(
            WebEnvironmentFixtures.any.httpApiUrl,
            expectedPath,
            { text: 'shirt' },
          );
        });

        it('should return the result', () => {
          expect(result).toStrictEqual({
            isSuccess: true,
            value: SearchFixtures.anyPage,
          });
        });
      });
    },
  );
});
