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
vitest.mock(import('./productTermHttpApi.ts'), () => ({
  searchProductTerms: vitest.fn(),
}));

import {
  type ProductCategoryPage,
  type ProductTagPage,
} from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { ProductRelationFixtures } from '../fixtures/ProductRelationFixtures.ts';
import { ProductTermFixtures } from '../fixtures/ProductTermFixtures.ts';
import { type ProductRelationSearchCriteria } from '../models/ProductRelationSearchCriteria.ts';
import { searchProductCategories } from './productCategoryHttpApi.ts';
import { searchProductTerms } from './productTermHttpApi.ts';
import { searchProductRelations } from './searchProductRelations.ts';

const ACCESS_TOKEN_FIXTURE: string = SessionFixtures.any.accessToken;
const CATEGORY_PAGE_FIXTURE: ProductCategoryPage = {
  items: [ProductCategoryFixtures.withParentCategoryIdAny],
  page: 2,
  pageSize: 10,
};
const STORE_ID_FIXTURE: string = StoreFixtures.any.id;
const TAG_PAGE_FIXTURE: ProductTagPage = {
  items: [ProductTermFixtures.anyTag],
  page: 2,
  pageSize: 10,
};

describe(searchProductRelations, () => {
  describe.each<[string, ProductRelationSearchCriteria, object, object]>([
    [
      'only a page',
      { page: 2, pageSize: 10 },
      { page: 2, pageSize: 10 },
      { page: 2, pageSize: 10 },
    ],
    [
      'a product and a text',
      { page: 2, pageSize: 10, productId: 'product-id', text: 'win' },
      { nameLike: 'win', page: 2, pageSize: 10, productIds: ['product-id'] },
      { page: 2, pageSize: 10, productIds: ['product-id'], valueLike: 'win' },
    ],
    [
      'a text of two characters',
      { page: 2, pageSize: 10, text: 'TV' },
      { name: 'TV', page: 2, pageSize: 10 },
      { page: 2, pageSize: 10, value: 'TV' },
    ],
  ])(
    'having %s',
    (
      _: string,
      criteriaFixture: ProductRelationSearchCriteria,
      expectedCategoryCriteria: object,
      expectedTagCriteria: object,
    ) => {
      describe('when called for categories', () => {
        let result: unknown;

        beforeAll(async () => {
          (
            searchProductCategories as Mock<typeof searchProductCategories>
          ).mockResolvedValueOnce({
            isSuccess: true,
            value: CATEGORY_PAGE_FIXTURE,
          });

          result = await searchProductRelations(
            ACCESS_TOKEN_FIXTURE,
            STORE_ID_FIXTURE,
            'category',
            criteriaFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call searchProductCategories()', () => {
          expect(searchProductCategories).toHaveBeenCalledExactlyOnceWith(
            ACCESS_TOKEN_FIXTURE,
            STORE_ID_FIXTURE,
            expectedCategoryCriteria,
          );
        });

        it('should label each category with its path', () => {
          expect(result).toStrictEqual({
            isSuccess: true,
            value: {
              items: [ProductRelationFixtures.withParentCategory],
              page: 2,
              pageSize: 10,
            },
          });
        });
      });

      describe('when called for tags', () => {
        let result: unknown;

        beforeAll(async () => {
          (
            searchProductTerms as Mock<typeof searchProductTerms>
          ).mockResolvedValueOnce({ isSuccess: true, value: TAG_PAGE_FIXTURE });

          result = await searchProductRelations(
            ACCESS_TOKEN_FIXTURE,
            STORE_ID_FIXTURE,
            'tag',
            criteriaFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call searchProductTerms()', () => {
          expect(searchProductTerms).toHaveBeenCalledExactlyOnceWith(
            ACCESS_TOKEN_FIXTURE,
            STORE_ID_FIXTURE,
            'tag',
            expectedTagCriteria,
          );
        });

        it('should label each tag with its value', () => {
          expect(result).toStrictEqual({
            isSuccess: true,
            value: {
              items: [ProductRelationFixtures.anyTag],
              page: 2,
              pageSize: 10,
            },
          });
        });
      });
    },
  );

  describe('having a page', () => {
    describe('when called for categories, and searchProductCategories() resolves a failure', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          searchProductCategories as Mock<typeof searchProductCategories>
        ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

        result = await searchProductRelations(
          ACCESS_TOKEN_FIXTURE,
          STORE_ID_FIXTURE,
          'category',
          { page: 1, pageSize: 10 },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return the failure', () => {
        expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
      });
    });

    describe('when called for tags, and searchProductTerms() resolves a failure', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          searchProductTerms as Mock<typeof searchProductTerms>
        ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

        result = await searchProductRelations(
          ACCESS_TOKEN_FIXTURE,
          STORE_ID_FIXTURE,
          'tag',
          { page: 1, pageSize: 10 },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return the failure', () => {
        expect(result).toStrictEqual(HttpApiResultFixtures.anyFailure);
      });
    });
  });
});
