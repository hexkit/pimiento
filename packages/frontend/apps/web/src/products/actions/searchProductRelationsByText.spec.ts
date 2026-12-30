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
vitest.mock(import('../server/searchProductRelations.ts'), () => ({
  searchProductRelations: vitest.fn(),
}));

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { ProductRelationFixtures } from '../fixtures/ProductRelationFixtures.ts';
import { type ProductRelationPage } from '../models/ProductRelation.ts';
import { searchProductRelations } from '../server/searchProductRelations.ts';
import { searchProductRelationsByText } from './searchProductRelationsByText.ts';

describe(searchProductRelationsByText, () => {
  describe.each<[string, string | undefined, object]>([
    ['no text', undefined, { page: 2, pageSize: 10 }],
    ['a text', 'cloth', { page: 2, pageSize: 10, text: 'cloth' }],
  ])(
    'having %s',
    (_: string, textFixture: string | undefined, expectedCriteria: object) => {
      describe('when called', () => {
        let resultFixture: HttpApiResult<ProductRelationPage>;
        let result: unknown;

        beforeAll(async () => {
          resultFixture = {
            isSuccess: true,
            value: ProductRelationFixtures.anyCategoryPage,
          };
          (
            runWithSessionToken as Mock<typeof runWithSessionToken>
          ).mockImplementationOnce(async (call) =>
            call(SessionFixtures.any.accessToken),
          );
          (
            searchProductRelations as Mock<typeof searchProductRelations>
          ).mockResolvedValueOnce(resultFixture);

          result = await searchProductRelationsByText(
            'store-id',
            'category',
            textFixture,
            2,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call searchProductRelations() with the session token', () => {
          expect(searchProductRelations).toHaveBeenCalledExactlyOnceWith(
            SessionFixtures.any.accessToken,
            'store-id',
            'category',
            expectedCriteria,
          );
        });

        it('should return the result', () => {
          expect(result).toBe(resultFixture);
        });
      });
    },
  );
});
