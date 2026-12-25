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
import { StoreNotFoundError } from '../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { ProductTypeFixtures } from '../fixtures/ProductTypeFixtures.js';
import { CreateManyProductTypeCommand } from '../models/CreateManyProductTypeCommand.js';
import { type CreateProductTypeCommand } from '../models/CreateProductTypeCommand.js';
import { type ProductTypePersistenceOutputPort } from '../ports/ProductTypePersistenceOutputPort.js';
import { CreateManyProductTypeCommandHandler } from './CreateManyProductTypeCommandHandler.js';

function buildProductTypeCommandFixture(
  storeId: string,
): CreateProductTypeCommand {
  return {
    id: ProductTypeFixtures.any.id,
    storeId,
    value: ProductTypeFixtures.any.value,
  };
}

describe(CreateManyProductTypeCommandHandler, () => {
  let productTypePersistenceOutputPortMock: Mocked<ProductTypePersistenceOutputPort>;
  let resolveMock: ReturnType<typeof vitest.fn>;
  let createManyProductTypeCommandHandler: CreateManyProductTypeCommandHandler;

  beforeAll(() => {
    productTypePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    resolveMock = vitest.fn();

    createManyProductTypeCommandHandler =
      new CreateManyProductTypeCommandHandler(
        productTypePersistenceOutputPortMock,
        { resolve: resolveMock } as unknown as StoreReferenceResolver,
      );
  });

  describe('.handle', () => {
    describe('having no product types', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await createManyProductTypeCommandHandler.handle(
            new CreateManyProductTypeCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).not.toHaveBeenCalled();
        });

        it('should not call productTypePersistenceOutputPort.createMany()', () => {
          expect(
            productTypePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a product type with an empty value', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyProductTypeCommandHandler.handle(
              new CreateManyProductTypeCommand([
                {
                  ...buildProductTypeCommandFixture(
                    ProductTypeFixtures.any.storeId,
                  ),
                  value: '',
                },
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

        it('should not call productTypePersistenceOutputPort.createMany()', () => {
          expect(
            productTypePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a product type', () => {
      let commandFixture: CreateManyProductTypeCommand;

      beforeAll(() => {
        commandFixture = new CreateManyProductTypeCommand([
          buildProductTypeCommandFixture(
            ProductTypeFixtures.any.storeId.toUpperCase(),
          ),
        ]);
      });

      describe('when called', () => {
        let resolvedFixture: CreateProductTypeCommand[];
        let result: unknown;

        beforeAll(async () => {
          resolvedFixture = [
            buildProductTypeCommandFixture(ProductTypeFixtures.any.storeId),
          ];

          resolveMock.mockResolvedValueOnce(resolvedFixture);

          result =
            await createManyProductTypeCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).toHaveBeenCalledExactlyOnceWith(
            commandFixture.productTypes,
          );
        });

        it('should call productTypePersistenceOutputPort.createMany() with the resolved product types', () => {
          expect(
            productTypePersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductTypeCommand(resolvedFixture),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and storeReferenceResolver.resolve() rejects', () => {
        let errorFixture: StoreNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new StoreNotFoundError();

          resolveMock.mockRejectedValueOnce(errorFixture);

          try {
            await createManyProductTypeCommandHandler.handle(commandFixture);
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

        it('should not call productTypePersistenceOutputPort.createMany()', () => {
          expect(
            productTypePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
