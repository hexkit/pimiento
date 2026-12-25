import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { DeleteManyProductCommand } from '../models/DeleteManyProductCommand.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import { ProductNotFoundError } from '../models/ProductNotFoundError.js';
import { type ProductPersistenceOutputPort } from '../ports/ProductPersistenceOutputPort.js';
import { type ProductRemovalService } from '../services/ProductRemovalService.js';
import { DeleteManyProductCommandHandler } from './DeleteManyProductCommandHandler.js';

describe(DeleteManyProductCommandHandler, () => {
  let persistenceMock: Mocked<ProductPersistenceOutputPort>;
  let removalMock: Mocked<ProductRemovalService>;
  let service: DeleteManyProductCommandHandler;

  beforeAll(() => {
    persistenceMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    removalMock = { remove: vitest.fn(), removeMany: vitest.fn() } as Partial<
      Mocked<ProductRemovalService>
    > as Mocked<ProductRemovalService>;

    service = new DeleteManyProductCommandHandler(persistenceMock, removalMock);
  });

  describe('.handle', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await service.handle(
            new DeleteManyProductCommand({
              ids: [],
              storeId: ProductFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not remove products', () => {
          expect(removalMock.remove).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a malformed id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.handle(
              new DeleteManyProductCommand({
                ids: ['not-a-uuid'],
                storeId: ProductFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductNotFoundError', () => {
          expect(ProductNotFoundError.is(thrown)).toBe(true);
        });

        it('should not remove products', () => {
          expect(removalMock.remove).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed store id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await service.handle(
              new DeleteManyProductCommand({
                ids: [ProductFixtures.any.id],
                storeId: 'not-a-uuid',
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductNotFoundError', () => {
          expect(ProductNotFoundError.is(thrown)).toBe(true);
        });

        it('should not remove products', () => {
          expect(removalMock.remove).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a repeated id', () => {
      describe('when called, and the store has the product', () => {
        let result: unknown;

        beforeAll(async () => {
          persistenceMock.findMany.mockResolvedValueOnce([ProductFixtures.any]);

          result = await service.handle(
            new DeleteManyProductCommand({
              ids: [
                ProductFixtures.any.id,
                ProductFixtures.any.id.toUpperCase(),
              ],
              storeId: ProductFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the products of the store', () => {
          expect(persistenceMock.findMany).toHaveBeenCalledExactlyOnceWith(
            new ProductFindQuery({
              filters: {
                ids: [
                  ProductFixtures.any.id,
                  ProductFixtures.any.id.toUpperCase(),
                ],
                storeIds: [ProductFixtures.any.storeId],
              },
            }),
          );
        });

        it('should remove the products', () => {
          expect(removalMock.remove).toHaveBeenCalledExactlyOnceWith([
            ProductFixtures.any,
          ]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store does not have the product', () => {
        let thrown: unknown;

        beforeAll(async () => {
          persistenceMock.findMany.mockResolvedValueOnce([]);

          try {
            await service.handle(
              new DeleteManyProductCommand({
                ids: [ProductFixtures.any.id],
                storeId: ProductFixtures.any.storeId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductNotFoundError', () => {
          expect(ProductNotFoundError.is(thrown)).toBe(true);
        });

        it('should not remove products', () => {
          expect(removalMock.remove).not.toHaveBeenCalled();
        });
      });
    });
  });
});
