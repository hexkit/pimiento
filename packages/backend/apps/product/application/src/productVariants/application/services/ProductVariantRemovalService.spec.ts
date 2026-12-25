import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type PriceSetOutputPort } from '../../../priceSets/application/ports/PriceSetOutputPort.js';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.js';
import { ProductVariantFindQuery } from '../models/ProductVariantFindQuery.js';
import { type ProductVariantPersistenceOutputPort } from '../ports/ProductVariantPersistenceOutputPort.js';
import { ProductVariantRemovalService } from './ProductVariantRemovalService.js';

describe(ProductVariantRemovalService, () => {
  let priceSetMock: Mocked<PriceSetOutputPort>;
  let persistenceMock: Mocked<ProductVariantPersistenceOutputPort>;
  let service: ProductVariantRemovalService;

  beforeAll(() => {
    priceSetMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      update: vitest.fn(),
    };
    persistenceMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    service = new ProductVariantRemovalService(priceSetMock, persistenceMock);
  });

  describe('.removeMany', () => {
    describe('having filters', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          persistenceMock.findMany.mockResolvedValueOnce([
            ProductVariantFixtures.any,
          ]);

          result = await service.removeMany({
            productIds: [ProductVariantFixtures.any.productId],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the variants', () => {
          expect(persistenceMock.findMany).toHaveBeenCalledExactlyOnceWith(
            new ProductVariantFindQuery({
              filters: { productIds: [ProductVariantFixtures.any.productId] },
            }),
          );
        });

        it('should delete the price sets before the variants', () => {
          expect(priceSetMock.deleteMany).toHaveBeenCalledExactlyOnceWith([
            ProductVariantFixtures.any.priceSetId,
          ]);
          expect(priceSetMock.deleteMany).toHaveBeenCalledBefore(
            persistenceMock.deleteMany,
          );
        });

        it('should delete the variants', () => {
          expect(persistenceMock.deleteMany).toHaveBeenCalledExactlyOnceWith([
            ProductVariantFixtures.any.id,
          ]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.remove', () => {
    describe('having no variants', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await service.remove([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not delete price sets', () => {
          expect(priceSetMock.deleteMany).not.toHaveBeenCalled();
        });

        it('should not delete variants', () => {
          expect(persistenceMock.deleteMany).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a variant', () => {
      describe('when called, and the price service rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('rejected');
          priceSetMock.deleteMany.mockRejectedValueOnce(errorFixture);

          try {
            await service.remove([ProductVariantFixtures.any]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not delete the variant', () => {
          expect(persistenceMock.deleteMany).not.toHaveBeenCalled();
        });
      });
    });
  });
});
