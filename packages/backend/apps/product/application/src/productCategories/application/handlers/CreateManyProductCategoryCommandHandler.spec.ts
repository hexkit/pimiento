import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { type StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { type TaxClassReferenceResolver } from '../../../taxClassDirectory/application/services/TaxClassReferenceResolver.js';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.js';
import { CreateManyProductCategoryCommand } from '../models/CreateManyProductCategoryCommand.js';
import { type CreateProductCategoryCommand } from '../models/CreateProductCategoryCommand.js';
import { ProductCategoryNotFoundError } from '../models/ProductCategoryNotFoundError.js';
import { type ProductCategoryPersistenceOutputPort } from '../ports/ProductCategoryPersistenceOutputPort.js';
import { CreateManyProductCategoryCommandHandler } from './CreateManyProductCategoryCommandHandler.js';

const COMMAND_FIXTURE: CreateProductCategoryCommand = {
  description: ProductCategoryFixtures.withParentCategoryId.description,
  handle: 'shirts',
  id: ProductCategoryFixtures.withParentCategoryId.id,
  isActive: true,
  isInternal: false,
  name: ProductCategoryFixtures.withParentCategoryId.name,
  parentCategoryId:
    ProductCategoryFixtures.withParentCategoryId.parentCategoryId,
  rank: ProductCategoryFixtures.withParentCategoryId.rank,
  storeId: ProductCategoryFixtures.withParentCategoryId.storeId,
  taxClassId: ProductCategoryFixtures.withParentCategoryId.taxClassId,
};

describe(CreateManyProductCategoryCommandHandler, () => {
  let productCategoryPersistenceOutputPortMock: Mocked<ProductCategoryPersistenceOutputPort>;
  let resolveMock: ReturnType<typeof vitest.fn>;
  let resolveTaxClassesMock: ReturnType<typeof vitest.fn>;
  let createManyProductCategoryCommandHandler: CreateManyProductCategoryCommandHandler;

  beforeAll(() => {
    productCategoryPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    resolveMock = vitest.fn();
    resolveTaxClassesMock = vitest.fn();

    createManyProductCategoryCommandHandler =
      new CreateManyProductCategoryCommandHandler(
        productCategoryPersistenceOutputPortMock,
        { resolve: resolveMock } as unknown as StoreReferenceResolver,
        {
          resolve: resolveTaxClassesMock,
        } as unknown as TaxClassReferenceResolver,
      );
  });

  describe('.handle', () => {
    describe('having no items', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await createManyProductCategoryCommandHandler.handle(
            new CreateManyProductCategoryCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not resolve the store', () => {
          expect(resolveMock).not.toHaveBeenCalled();
        });

        it('should not call productCategoryPersistenceOutputPort.createMany()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an empty name', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyProductCategoryCommandHandler.handle(
              new CreateManyProductCategoryCommand([
                { ...COMMAND_FIXTURE, name: '' },
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductInvalidError', () => {
          expect(ProductInvalidError.is(thrown)).toBe(true);
        });

        it('should not call productCategoryPersistenceOutputPort.createMany()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed parent id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyProductCategoryCommandHandler.handle(
              new CreateManyProductCategoryCommand([
                { ...COMMAND_FIXTURE, parentCategoryId: 'not-a-uuid' },
              ]),
            );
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

        it('should not call productCategoryPersistenceOutputPort.createMany()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a valid item', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          resolveMock.mockResolvedValueOnce([COMMAND_FIXTURE]);

          result = await createManyProductCategoryCommandHandler.handle(
            new CreateManyProductCategoryCommand([COMMAND_FIXTURE]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should resolve the store', () => {
          expect(resolveMock).toHaveBeenCalledExactlyOnceWith([
            COMMAND_FIXTURE,
          ]);
        });

        it('should not resolve a tax class', () => {
          expect(resolveTaxClassesMock).not.toHaveBeenCalled();
        });

        it('should call productCategoryPersistenceOutputPort.createMany() with the resolved items', () => {
          expect(
            productCategoryPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductCategoryCommand([COMMAND_FIXTURE]),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store is not resolved', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('resolver rejected');
          resolveMock.mockRejectedValueOnce(errorFixture);

          try {
            await createManyProductCategoryCommandHandler.handle(
              new CreateManyProductCategoryCommand([COMMAND_FIXTURE]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the resolver error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not call productCategoryPersistenceOutputPort.createMany()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having items of two stores with tax classes', () => {
      let commandFixture: CreateManyProductCategoryCommand;

      beforeAll(() => {
        commandFixture = new CreateManyProductCategoryCommand([
          { ...COMMAND_FIXTURE, storeId: 'store-1', taxClassId: 'tax-class-1' },
          { ...COMMAND_FIXTURE, storeId: 'store-2', taxClassId: 'tax-class-2' },
          { ...COMMAND_FIXTURE, storeId: 'store-1', taxClassId: 'tax-class-3' },
          { ...COMMAND_FIXTURE, storeId: 'store-3', taxClassId: null },
        ]);
      });

      describe('when called', () => {
        beforeAll(async () => {
          resolveMock.mockResolvedValueOnce(commandFixture.productCategories);

          await createManyProductCategoryCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should resolve the tax classes of each store', () => {
          expect(resolveTaxClassesMock.mock.calls).toStrictEqual([
            ['store-1', ['tax-class-1', 'tax-class-3']],
            ['store-2', ['tax-class-2']],
          ]);
        });

        it('should call productCategoryPersistenceOutputPort.createMany()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });

      describe('when called, and a tax class is not resolved', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('resolver rejected');
          resolveMock.mockResolvedValueOnce(commandFixture.productCategories);
          resolveTaxClassesMock.mockRejectedValueOnce(errorFixture);

          try {
            await createManyProductCategoryCommandHandler.handle(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the resolver error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not call productCategoryPersistenceOutputPort.createMany()', () => {
          expect(
            productCategoryPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
