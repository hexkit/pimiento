import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductCategoryFixtures } from '../../../productCategories/application/fixtures/ProductCategoryFixtures.js';
import { ProductCategoryFindQuery } from '../../../productCategories/application/models/ProductCategoryFindQuery.js';
import { ProductCategoryNotFoundError } from '../../../productCategories/application/models/ProductCategoryNotFoundError.js';
import { type ProductCategoryPersistenceOutputPort } from '../../../productCategories/application/ports/ProductCategoryPersistenceOutputPort.js';
import { ProductOptionFixtures } from '../../../productOptions/application/fixtures/ProductOptionFixtures.js';
import { ProductOptionFindQuery } from '../../../productOptions/application/models/ProductOptionFindQuery.js';
import { ProductOptionNotFoundError } from '../../../productOptions/application/models/ProductOptionNotFoundError.js';
import { type ProductOptionPersistenceOutputPort } from '../../../productOptions/application/ports/ProductOptionPersistenceOutputPort.js';
import { ProductTagFixtures } from '../../../productTags/application/fixtures/ProductTagFixtures.js';
import { ProductTagFindQuery } from '../../../productTags/application/models/ProductTagFindQuery.js';
import { ProductTagNotFoundError } from '../../../productTags/application/models/ProductTagNotFoundError.js';
import { type ProductTagPersistenceOutputPort } from '../../../productTags/application/ports/ProductTagPersistenceOutputPort.js';
import { ProductTypeFixtures } from '../../../productTypes/application/fixtures/ProductTypeFixtures.js';
import { ProductTypeFindQuery } from '../../../productTypes/application/models/ProductTypeFindQuery.js';
import { ProductTypeNotFoundError } from '../../../productTypes/application/models/ProductTypeNotFoundError.js';
import { type ProductTypePersistenceOutputPort } from '../../../productTypes/application/ports/ProductTypePersistenceOutputPort.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { ProductRelationService } from './ProductRelationService.js';

const NO_RELATIONS_FIXTURE: Parameters<
  ProductRelationService['assertRelationsOfStore']
>[0] = {
  categoryIds: [],
  options: [],
  ownedOptionIds: [],
  storeId: ProductFixtures.any.storeId,
  tagIds: [],
  typeIds: [],
};

describe(ProductRelationService, () => {
  let categoryMock: Mocked<ProductCategoryPersistenceOutputPort>;
  let optionMock: Mocked<ProductOptionPersistenceOutputPort>;
  let tagMock: Mocked<ProductTagPersistenceOutputPort>;
  let typeMock: Mocked<ProductTypePersistenceOutputPort>;
  let service: ProductRelationService;

  beforeAll(() => {
    categoryMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    optionMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    tagMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    typeMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    service = new ProductRelationService(
      categoryMock,
      optionMock,
      tagMock,
      typeMock,
    );
  });

  describe('.assertRelationsOfStore', () => {
    describe('having no relations', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await service.assertRelationsOfStore(NO_RELATIONS_FIXTURE);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find anything', () => {
          expect(categoryMock.findMany).not.toHaveBeenCalled();
          expect(optionMock.findMany).not.toHaveBeenCalled();
          expect(tagMock.findMany).not.toHaveBeenCalled();
          expect(typeMock.findMany).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having categoryIds', () => {
      describe('when called, and the store has them', () => {
        let result: unknown;

        beforeAll(async () => {
          categoryMock.findMany.mockResolvedValueOnce([
            ProductCategoryFixtures.any,
          ]);

          result = await service.assertRelationsOfStore({
            ...NO_RELATIONS_FIXTURE,
            categoryIds: [ProductCategoryFixtures.any.id],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find them in the store', () => {
          expect(categoryMock.findMany).toHaveBeenCalledExactlyOnceWith(
            new ProductCategoryFindQuery({
              filters: {
                ids: [ProductCategoryFixtures.any.id],
                storeIds: [ProductFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store does not have them', () => {
        let thrown: unknown;

        beforeAll(async () => {
          categoryMock.findMany.mockResolvedValueOnce([]);

          try {
            await service.assertRelationsOfStore({
              ...NO_RELATIONS_FIXTURE,
              categoryIds: [ProductCategoryFixtures.any.id],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductCategoryNotFoundError', () => {
          expect(ProductCategoryNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called with a malformed id', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.assertRelationsOfStore({
              ...NO_RELATIONS_FIXTURE,
              categoryIds: ['not-a-uuid'],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductCategoryNotFoundError', () => {
          expect(ProductCategoryNotFoundError.is(thrown)).toBe(true);
        });

        it('should not find them', () => {
          expect(categoryMock.findMany).not.toHaveBeenCalled();
        });
      });
    });

    describe('having tagIds', () => {
      describe('when called, and the store has them', () => {
        let result: unknown;

        beforeAll(async () => {
          tagMock.findMany.mockResolvedValueOnce([ProductTagFixtures.any]);

          result = await service.assertRelationsOfStore({
            ...NO_RELATIONS_FIXTURE,
            tagIds: [ProductTagFixtures.any.id],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find them in the store', () => {
          expect(tagMock.findMany).toHaveBeenCalledExactlyOnceWith(
            new ProductTagFindQuery({
              filters: {
                ids: [ProductTagFixtures.any.id],
                storeIds: [ProductFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store does not have them', () => {
        let thrown: unknown;

        beforeAll(async () => {
          tagMock.findMany.mockResolvedValueOnce([]);

          try {
            await service.assertRelationsOfStore({
              ...NO_RELATIONS_FIXTURE,
              tagIds: [ProductTagFixtures.any.id],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductTagNotFoundError', () => {
          expect(ProductTagNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called with a malformed id', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.assertRelationsOfStore({
              ...NO_RELATIONS_FIXTURE,
              tagIds: ['not-a-uuid'],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductTagNotFoundError', () => {
          expect(ProductTagNotFoundError.is(thrown)).toBe(true);
        });

        it('should not find them', () => {
          expect(tagMock.findMany).not.toHaveBeenCalled();
        });
      });
    });

    describe('having typeIds', () => {
      describe('when called, and the store has them', () => {
        let result: unknown;

        beforeAll(async () => {
          typeMock.findMany.mockResolvedValueOnce([ProductTypeFixtures.any]);

          result = await service.assertRelationsOfStore({
            ...NO_RELATIONS_FIXTURE,
            typeIds: [ProductTypeFixtures.any.id],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find them in the store', () => {
          expect(typeMock.findMany).toHaveBeenCalledExactlyOnceWith(
            new ProductTypeFindQuery({
              filters: {
                ids: [ProductTypeFixtures.any.id],
                storeIds: [ProductFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store does not have them', () => {
        let thrown: unknown;

        beforeAll(async () => {
          typeMock.findMany.mockResolvedValueOnce([]);

          try {
            await service.assertRelationsOfStore({
              ...NO_RELATIONS_FIXTURE,
              typeIds: [ProductTypeFixtures.any.id],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductTypeNotFoundError', () => {
          expect(ProductTypeNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called with a malformed id', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.assertRelationsOfStore({
              ...NO_RELATIONS_FIXTURE,
              typeIds: ['not-a-uuid'],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductTypeNotFoundError', () => {
          expect(ProductTypeNotFoundError.is(thrown)).toBe(true);
        });

        it('should not find them', () => {
          expect(typeMock.findMany).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a shared option', () => {
      describe('when called, and the store has it', () => {
        let result: unknown;

        beforeAll(async () => {
          optionMock.findMany.mockResolvedValueOnce([
            ProductOptionFixtures.any,
          ]);

          result = await service.assertRelationsOfStore({
            ...NO_RELATIONS_FIXTURE,
            options: [
              {
                kind: 'existing',
                optionId: ProductOptionFixtures.any.id.toUpperCase(),
                valueIds: [ProductOptionFixtures.any.values[0]?.id ?? ''],
              },
            ],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find it in the store', () => {
          expect(optionMock.findMany).toHaveBeenCalledExactlyOnceWith(
            new ProductOptionFindQuery({
              filters: {
                ids: [ProductOptionFixtures.any.id.toUpperCase()],
                storeIds: [ProductFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store does not have it', () => {
        let thrown: unknown;

        beforeAll(async () => {
          optionMock.findMany.mockResolvedValueOnce([]);

          try {
            await service.assertRelationsOfStore({
              ...NO_RELATIONS_FIXTURE,
              options: [
                {
                  kind: 'existing',
                  optionId: ProductOptionFixtures.any.id,
                  valueIds: [ProductOptionFixtures.any.values[0]?.id ?? ''],
                },
              ],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductOptionNotFoundError', () => {
          expect(ProductOptionNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called with a value of another option', () => {
        let thrown: unknown;

        beforeAll(async () => {
          optionMock.findMany.mockResolvedValueOnce([
            ProductOptionFixtures.any,
          ]);

          try {
            await service.assertRelationsOfStore({
              ...NO_RELATIONS_FIXTURE,
              options: [
                {
                  kind: 'existing',
                  optionId: ProductOptionFixtures.any.id,
                  valueIds: [
                    ProductOptionFixtures.withIsExclusiveTrue.values[0]?.id ??
                      '',
                  ],
                },
              ],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductOptionNotFoundError', () => {
          expect(ProductOptionNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called with a malformed id', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.assertRelationsOfStore({
              ...NO_RELATIONS_FIXTURE,
              options: [
                {
                  kind: 'existing',
                  optionId: 'not-a-uuid',
                  valueIds: [ProductOptionFixtures.any.values[0]?.id ?? ''],
                },
              ],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductOptionNotFoundError', () => {
          expect(ProductOptionNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having an exclusive option', () => {
      describe('when called, and the product has it', () => {
        let result: unknown;

        beforeAll(async () => {
          optionMock.findMany.mockResolvedValueOnce([
            ProductOptionFixtures.withIsExclusiveTrue,
          ]);

          result = await service.assertRelationsOfStore({
            ...NO_RELATIONS_FIXTURE,
            options: [
              {
                kind: 'existing',
                optionId: ProductOptionFixtures.withIsExclusiveTrue.id,
                valueIds: [
                  ProductOptionFixtures.withIsExclusiveTrue.values[0]?.id ?? '',
                ],
              },
            ],
            ownedOptionIds: [ProductOptionFixtures.withIsExclusiveTrue.id],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the product does not have it', () => {
        let thrown: unknown;

        beforeAll(async () => {
          optionMock.findMany.mockResolvedValueOnce([
            ProductOptionFixtures.withIsExclusiveTrue,
          ]);

          try {
            await service.assertRelationsOfStore({
              ...NO_RELATIONS_FIXTURE,
              options: [
                {
                  kind: 'existing',
                  optionId: ProductOptionFixtures.withIsExclusiveTrue.id,
                  valueIds: [
                    ProductOptionFixtures.withIsExclusiveTrue.values[0]?.id ??
                      '',
                  ],
                },
              ],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductOptionNotFoundError', () => {
          expect(ProductOptionNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having a new exclusive option', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await service.assertRelationsOfStore({
            ...NO_RELATIONS_FIXTURE,
            options: [
              { id: 'a', kind: 'exclusive', title: 'Engraving', values: [] },
            ],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find it', () => {
          expect(optionMock.findMany).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});
