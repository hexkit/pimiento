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
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.js';
import { ShippingOptionFindQuery } from '../models/ShippingOptionFindQuery.js';
import { type ShippingOptionPersistenceOutputPort } from '../ports/ShippingOptionPersistenceOutputPort.js';
import { ShippingOptionRemovalService } from './ShippingOptionRemovalService.js';

describe(ShippingOptionRemovalService, () => {
  let priceSetOutputPortMock: Mocked<PriceSetOutputPort>;
  let shippingOptionPersistenceOutputPortMock: Mocked<ShippingOptionPersistenceOutputPort>;
  let shippingOptionRemovalService: ShippingOptionRemovalService;

  beforeAll(() => {
    priceSetOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      update: vitest.fn(),
    };
    shippingOptionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    shippingOptionRemovalService = new ShippingOptionRemovalService(
      priceSetOutputPortMock,
      shippingOptionPersistenceOutputPortMock,
    );
  });

  describe('.remove', () => {
    describe('having shipping options', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await shippingOptionRemovalService.remove([
            ShippingOptionFixtures.any,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should delete the price sets first', () => {
          expect(
            priceSetOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith([
            ShippingOptionFixtures.any.priceSetId,
          ]);
          expect(priceSetOutputPortMock.deleteMany).toHaveBeenCalledBefore(
            shippingOptionPersistenceOutputPortMock.deleteMany,
          );
        });

        it('should delete the shipping options', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith([ShippingOptionFixtures.any.id]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the price sets cannot be deleted', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('price service unavailable');

          priceSetOutputPortMock.deleteMany.mockRejectedValueOnce(errorFixture);

          try {
            await shippingOptionRemovalService.remove([
              ShippingOptionFixtures.any,
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should keep the shipping options', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having no shipping options', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await shippingOptionRemovalService.remove([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not delete anything', () => {
          expect(priceSetOutputPortMock.deleteMany).not.toHaveBeenCalled();
          expect(
            shippingOptionPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.removeMany', () => {
    describe('having filters', () => {
      describe('when called', () => {
        beforeAll(async () => {
          shippingOptionPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );

          await shippingOptionRemovalService.removeMany({
            storeIds: [ShippingOptionFixtures.any.storeId],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the shipping options', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ShippingOptionFindQuery({
              filters: { storeIds: [ShippingOptionFixtures.any.storeId] },
            }),
          );
        });

        it('should delete the price sets and the shipping options found', () => {
          expect(
            priceSetOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith([
            ShippingOptionFixtures.any.priceSetId,
          ]);
          expect(
            shippingOptionPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith([ShippingOptionFixtures.any.id]);
        });
      });
    });
  });
});
