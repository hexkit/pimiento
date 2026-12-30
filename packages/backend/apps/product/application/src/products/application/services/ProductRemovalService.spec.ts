import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type ProductVariantRemovalService } from '../../../productVariants/application/services/ProductVariantRemovalService.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import { type ProductEventOutputPort } from '../ports/ProductEventOutputPort.js';
import { type ProductPersistenceOutputPort } from '../ports/ProductPersistenceOutputPort.js';
import { ProductRemovalService } from './ProductRemovalService.js';

describe(ProductRemovalService, () => {
  let eventMock: Mocked<ProductEventOutputPort>;
  let persistenceMock: Mocked<ProductPersistenceOutputPort>;
  let variantRemovalMock: Mocked<ProductVariantRemovalService>;
  let service: ProductRemovalService;

  beforeAll(() => {
    eventMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
      publishUpdated: vitest.fn(),
    };
    persistenceMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    variantRemovalMock = {
      remove: vitest.fn(),
      removeMany: vitest.fn(),
    } as Partial<
      Mocked<ProductVariantRemovalService>
    > as Mocked<ProductVariantRemovalService>;

    service = new ProductRemovalService(
      persistenceMock,
      variantRemovalMock,
      eventMock,
    );
  });

  describe('.removeMany', () => {
    describe('having filters', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          persistenceMock.findMany.mockResolvedValueOnce([ProductFixtures.any]);

          result = await service.removeMany({
            storeIds: [ProductFixtures.any.storeId],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the products', () => {
          expect(persistenceMock.findMany).toHaveBeenCalledExactlyOnceWith(
            new ProductFindQuery({
              filters: { storeIds: [ProductFixtures.any.storeId] },
            }),
          );
        });

        it('should remove the variants before the products', () => {
          expect(variantRemovalMock.removeMany).toHaveBeenCalledExactlyOnceWith(
            { productIds: [ProductFixtures.any.id] },
          );
          expect(variantRemovalMock.removeMany).toHaveBeenCalledBefore(
            persistenceMock.deleteMany,
          );
        });

        it('should delete the products', () => {
          expect(persistenceMock.deleteMany).toHaveBeenCalledExactlyOnceWith([
            ProductFixtures.any.id,
          ]);
        });

        it('should announce the deletion after the products are deleted', () => {
          expect(eventMock.publishDeleted).toHaveBeenCalledExactlyOnceWith([
            ProductFixtures.any.id,
          ]);
          expect(eventMock.publishDeleted).toHaveBeenCalledAfter(
            persistenceMock.deleteMany,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.remove', () => {
    describe('having no products', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await service.remove([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not remove variants', () => {
          expect(variantRemovalMock.removeMany).not.toHaveBeenCalled();
        });

        it('should not announce a deletion', () => {
          expect(eventMock.publishDeleted).not.toHaveBeenCalled();
        });

        it('should not delete products', () => {
          expect(persistenceMock.deleteMany).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a product', () => {
      describe('when called, and productPersistenceOutputPort.deleteMany() rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database down');
          persistenceMock.deleteMany.mockRejectedValueOnce(errorFixture);

          try {
            await service.remove([ProductFixtures.any]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should announce an update, because the variants are gone', () => {
          expect(eventMock.publishUpdated).toHaveBeenCalledExactlyOnceWith([
            ProductFixtures.any.id,
          ]);
        });

        it('should not announce a deletion', () => {
          expect(eventMock.publishDeleted).not.toHaveBeenCalled();
        });

        it('should reject with the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
