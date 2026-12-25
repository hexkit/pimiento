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
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.js';
import { CreateManyProductOptionCommand } from '../models/CreateManyProductOptionCommand.js';
import { type CreateProductOptionCommand } from '../models/CreateProductOptionCommand.js';
import { type ProductOptionPersistenceOutputPort } from '../ports/ProductOptionPersistenceOutputPort.js';
import { CreateManyProductOptionCommandHandler } from './CreateManyProductOptionCommandHandler.js';

const COMMAND_FIXTURE: CreateProductOptionCommand = {
  id: ProductOptionFixtures.any.id,
  storeId: ProductOptionFixtures.any.storeId,
  title: 'Size',
  values: [{ id: '71000000-0000-4000-8000-000000000001', value: 'S' }],
};

describe(CreateManyProductOptionCommandHandler, () => {
  let productOptionPersistenceOutputPortMock: Mocked<ProductOptionPersistenceOutputPort>;
  let resolveMock: ReturnType<typeof vitest.fn>;
  let createManyProductOptionCommandHandler: CreateManyProductOptionCommandHandler;

  beforeAll(() => {
    productOptionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    resolveMock = vitest.fn();

    createManyProductOptionCommandHandler =
      new CreateManyProductOptionCommandHandler(
        productOptionPersistenceOutputPortMock,
        { resolve: resolveMock } as unknown as StoreReferenceResolver,
      );
  });

  describe('.handle', () => {
    describe('having no items', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await createManyProductOptionCommandHandler.handle(
            new CreateManyProductOptionCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not resolve the store', () => {
          expect(resolveMock).not.toHaveBeenCalled();
        });

        it('should not call productOptionPersistenceOutputPort.createMany()', () => {
          expect(
            productOptionPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an empty title', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyProductOptionCommandHandler.handle(
              new CreateManyProductOptionCommand([
                { ...COMMAND_FIXTURE, title: '' },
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

        it('should not call productOptionPersistenceOutputPort.createMany()', () => {
          expect(
            productOptionPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having no values', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyProductOptionCommandHandler.handle(
              new CreateManyProductOptionCommand([
                { ...COMMAND_FIXTURE, values: [] },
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

        it('should not call productOptionPersistenceOutputPort.createMany()', () => {
          expect(
            productOptionPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a valid item', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          resolveMock.mockResolvedValueOnce([COMMAND_FIXTURE]);

          result = await createManyProductOptionCommandHandler.handle(
            new CreateManyProductOptionCommand([COMMAND_FIXTURE]),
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

        it('should call productOptionPersistenceOutputPort.createMany() with the resolved items', () => {
          expect(
            productOptionPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductOptionCommand([COMMAND_FIXTURE]),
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
            await createManyProductOptionCommandHandler.handle(
              new CreateManyProductOptionCommand([COMMAND_FIXTURE]),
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

        it('should not call productOptionPersistenceOutputPort.createMany()', () => {
          expect(
            productOptionPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
