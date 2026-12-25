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

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { listProductCategories } from './listProductCategories.ts';
import { searchProductCategories } from './productCategoryHttpApi.ts';

describe(listProductCategories, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        searchProductCategories as Mock<typeof searchProductCategories>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: ProductCategoryFixtures.anyPage,
      });

      result = await listProductCategories(
        SessionFixtures.any.accessToken,
        ProductCategoryFixtures.any.storeId,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchProductCategories() with the largest page', () => {
      expect(searchProductCategories).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        ProductCategoryFixtures.any.storeId,
        { page: 1, pageSize: 50 },
      );
    });

    it('should return the categories', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: [ProductCategoryFixtures.any],
      });
    });
  });
});
