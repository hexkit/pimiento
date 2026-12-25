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
import { ProductTagFixtures } from '../fixtures/ProductTagFixtures.js';
import { CreateManyProductTagCommand } from '../models/CreateManyProductTagCommand.js';
import { type CreateProductTagCommand } from '../models/CreateProductTagCommand.js';
import { type ProductTagPersistenceOutputPort } from '../ports/ProductTagPersistenceOutputPort.js';
import { CreateManyProductTagCommandHandler } from './CreateManyProductTagCommandHandler.js';

function buildProductTagCommandFixture(
  storeId: string,
): CreateProductTagCommand {
  return {
    id: ProductTagFixtures.any.id,
    storeId,
    value: ProductTagFixtures.any.value,
  };
}

describe(CreateManyProductTagCommandHandler, () => {
  let productTagPersistenceOutputPortMock: Mocked<ProductTagPersistenceOutputPort>;
  let resolveMock: ReturnType<typeof vitest.fn>;
  let createManyProductTagCommandHandler: CreateManyProductTagCommandHandler;

  beforeAll(() => {
    productTagPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    resolveMock = vitest.fn();

    createManyProductTagCommandHandler = new CreateManyProductTagCommandHandler(
      productTagPersistenceOutputPortMock,
      { resolve: resolveMock } as unknown as StoreReferenceResolver,
    );
  });

  describe('.handle', () => {
    describe('having no product tags', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await createManyProductTagCommandHandler.handle(
            new CreateManyProductTagCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).not.toHaveBeenCalled();
        });

        it('should not call productTagPersistenceOutputPort.createMany()', () => {
          expect(
            productTagPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a product tag with an empty value', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyProductTagCommandHandler.handle(
              new CreateManyProductTagCommand([
                {
                  ...buildProductTagCommandFixture(
                    ProductTagFixtures.any.storeId,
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

        it('should not call productTagPersistenceOutputPort.createMany()', () => {
          expect(
            productTagPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a product tag', () => {
      let commandFixture: CreateManyProductTagCommand;

      beforeAll(() => {
        commandFixture = new CreateManyProductTagCommand([
          buildProductTagCommandFixture(
            ProductTagFixtures.any.storeId.toUpperCase(),
          ),
        ]);
      });

      describe('when called', () => {
        let resolvedFixture: CreateProductTagCommand[];
        let result: unknown;

        beforeAll(async () => {
          resolvedFixture = [
            buildProductTagCommandFixture(ProductTagFixtures.any.storeId),
          ];

          resolveMock.mockResolvedValueOnce(resolvedFixture);

          result =
            await createManyProductTagCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).toHaveBeenCalledExactlyOnceWith(
            commandFixture.productTags,
          );
        });

        it('should call productTagPersistenceOutputPort.createMany() with the resolved product tags', () => {
          expect(
            productTagPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductTagCommand(resolvedFixture),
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
            await createManyProductTagCommandHandler.handle(commandFixture);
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

        it('should not call productTagPersistenceOutputPort.createMany()', () => {
          expect(
            productTagPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
