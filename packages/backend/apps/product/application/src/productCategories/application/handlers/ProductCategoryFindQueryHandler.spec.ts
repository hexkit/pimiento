import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { type ProductCategory } from '../../domain/models/ProductCategory.js';
import { type ProductCategoryWithAncestors } from '../../domain/models/ProductCategoryWithAncestors.js';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.js';
import { ProductCategoryWithAncestorsFixtures } from '../fixtures/ProductCategoryWithAncestorsFixtures.js';
import { ProductCategoryFindQuery } from '../models/ProductCategoryFindQuery.js';
import { type ProductCategoryPersistenceOutputPort } from '../ports/ProductCategoryPersistenceOutputPort.js';
import { type EffectiveTaxClassService } from '../services/EffectiveTaxClassService.js';
import { ProductCategoryFindQueryHandler } from './ProductCategoryFindQueryHandler.js';

describe(ProductCategoryFindQueryHandler, () => {
  let productCategoryPersistenceOutputPortMock: Mocked<ProductCategoryPersistenceOutputPort>;
  let classifyProductCategoriesMock: ReturnType<typeof vitest.fn>;
  let productCategoryFindQueryHandler: ProductCategoryFindQueryHandler;

  beforeAll(() => {
    productCategoryPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    classifyProductCategoriesMock = vitest.fn();

    productCategoryFindQueryHandler = new ProductCategoryFindQueryHandler(
      productCategoryPersistenceOutputPortMock,
      {
        classifyProductCategories: classifyProductCategoriesMock,
      } as unknown as EffectiveTaxClassService,
    );
  });

  describe('.handle', () => {
    describe.each<[string, ProductCategoryFindQuery, ProductCategoryFindQuery]>(
      [
        [
          'no filters',
          new ProductCategoryFindQuery({ filters: {} }),
          new ProductCategoryFindQuery({ filters: {} }),
        ],
        [
          'ids and a pagination',
          new ProductCategoryFindQuery({
            filters: { ids: [ProductCategoryFixtures.any.id] },
            pagination: { page: 2, pageSize: 5 },
          }),
          new ProductCategoryFindQuery({
            filters: { ids: [ProductCategoryFixtures.any.id] },
            pagination: { page: 2, pageSize: 5 },
          }),
        ],
        [
          'ids, one of them not a UUID',
          new ProductCategoryFindQuery({
            filters: { ids: ['not-a-uuid', ProductCategoryFixtures.any.id] },
          }),
          new ProductCategoryFindQuery({
            filters: { ids: [ProductCategoryFixtures.any.id] },
          }),
        ],
        [
          'parentCategoryIds, one of them not a UUID',
          new ProductCategoryFindQuery({
            filters: {
              parentCategoryIds: ['not-a-uuid', ProductCategoryFixtures.any.id],
            },
          }),
          new ProductCategoryFindQuery({
            filters: { parentCategoryIds: [ProductCategoryFixtures.any.id] },
          }),
        ],
        [
          'productIds, one of them not a UUID',
          new ProductCategoryFindQuery({
            filters: { productIds: ['not-a-uuid', ProductFixtures.any.id] },
          }),
          new ProductCategoryFindQuery({
            filters: { productIds: [ProductFixtures.any.id] },
          }),
        ],
        [
          'storeIds, one of them not a UUID',
          new ProductCategoryFindQuery({
            filters: {
              storeIds: ['not-a-uuid', ProductCategoryFixtures.any.storeId],
            },
          }),
          new ProductCategoryFindQuery({
            filters: { storeIds: [ProductCategoryFixtures.any.storeId] },
          }),
        ],
        [
          'a short exact name surrounded by spaces',
          new ProductCategoryFindQuery({ filters: { name: ' TV ' } }),
          new ProductCategoryFindQuery({ filters: { name: 'TV' } }),
        ],
        [
          'a name surrounded by spaces',
          new ProductCategoryFindQuery({ filters: { nameLike: '  Summ  ' } }),
          new ProductCategoryFindQuery({ filters: { nameLike: 'Summ' } }),
        ],
      ],
    )(
      'having %s',
      (
        _: string,
        queryFixture: ProductCategoryFindQuery,
        expectedQuery: ProductCategoryFindQuery,
      ) => {
        describe('when called', () => {
          let classifiedEntitiesFixture: ProductCategoryWithAncestors[];
          let entitiesFixture: ProductCategory[];
          let result: unknown;

          beforeAll(async () => {
            classifiedEntitiesFixture = [
              ProductCategoryWithAncestorsFixtures.any,
            ];
            entitiesFixture = [ProductCategoryFixtures.any];

            productCategoryPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );
            classifyProductCategoriesMock.mockResolvedValueOnce(
              classifiedEntitiesFixture,
            );

            result = await productCategoryFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productCategoryPersistenceOutputPort.findMany()', () => {
            expect(
              productCategoryPersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should call effectiveTaxClassService.classifyProductCategories()', () => {
            expect(
              classifyProductCategoriesMock,
            ).toHaveBeenCalledExactlyOnceWith(entitiesFixture);
          });

          it('should return the classified entities', () => {
            expect(result).toBe(classifiedEntitiesFixture);
          });
        });
      },
    );

    describe.each<[string, ProductCategoryFindQuery]>([
      [
        'an empty id list',
        new ProductCategoryFindQuery({ filters: { ids: [] } }),
      ],
      [
        'only ids that are not UUIDs',
        new ProductCategoryFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only parentCategoryIds that are not UUIDs',
        new ProductCategoryFindQuery({
          filters: { parentCategoryIds: ['not-a-uuid'] },
        }),
      ],
      [
        'only productIds that are not UUIDs',
        new ProductCategoryFindQuery({
          filters: { productIds: ['not-a-uuid'] },
        }),
      ],
      [
        'only storeIds that are not UUIDs',
        new ProductCategoryFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductCategoryFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productCategoryFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call productCategoryPersistenceOutputPort.findMany()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, ProductCategoryFindQuery]>([
      [
        'an invalid pagination',
        new ProductCategoryFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
      [
        'a name of fewer than 3 characters',
        new ProductCategoryFindQuery({ filters: { nameLike: 'Pi' } }),
      ],
    ])('having %s', (_: string, queryFixture: ProductCategoryFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await productCategoryFindQueryHandler.handle(queryFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductFindQueryInvalidError', () => {
          expect(ProductFindQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not call productCategoryPersistenceOutputPort.findMany()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
