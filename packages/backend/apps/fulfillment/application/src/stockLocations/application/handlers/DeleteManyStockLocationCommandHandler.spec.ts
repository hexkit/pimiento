import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.js';
import { DeleteManyStockLocationCommand } from '../models/DeleteManyStockLocationCommand.js';
import { StockLocationNotFoundError } from '../models/StockLocationNotFoundError.js';
import { type StockLocationPersistenceOutputPort } from '../ports/StockLocationPersistenceOutputPort.js';
import { type StockLocationScopeService } from '../services/StockLocationScopeService.js';
import { DeleteManyStockLocationCommandHandler } from './DeleteManyStockLocationCommandHandler.js';

describe(DeleteManyStockLocationCommandHandler, () => {
  let assertStockLocationsOfStoresMock: ReturnType<typeof vitest.fn>;
  let stockLocationPersistenceOutputPortMock: Mocked<StockLocationPersistenceOutputPort>;
  let deleteManyStockLocationCommandHandler: DeleteManyStockLocationCommandHandler;

  beforeAll(() => {
    assertStockLocationsOfStoresMock = vitest.fn();
    stockLocationPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyStockLocationCommandHandler =
      new DeleteManyStockLocationCommandHandler(
        stockLocationPersistenceOutputPortMock,
        {
          assertStockLocationsOfStores: assertStockLocationsOfStoresMock,
        } as unknown as StockLocationScopeService,
      );
  });

  describe('.handle', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await deleteManyStockLocationCommandHandler.handle(
            new DeleteManyStockLocationCommand({
              ids: [],
              storeId: StockLocationFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call stockLocationScopeService.assertStockLocationsOfStores()', () => {
          expect(assertStockLocationsOfStoresMock).not.toHaveBeenCalled();
        });

        it('should not call stockLocationPersistenceOutputPort.deleteMany()', () => {
          expect(
            stockLocationPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having ids', () => {
      let commandFixture: DeleteManyStockLocationCommand;

      beforeAll(() => {
        commandFixture = new DeleteManyStockLocationCommand({
          ids: [
            StockLocationFixtures.any.id,
            StockLocationFixtures.withNameLisbonShop.id,
          ],
          storeId: StockLocationFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result =
            await deleteManyStockLocationCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call stockLocationScopeService.assertStockLocationsOfStores()', () => {
          expect(
            assertStockLocationsOfStoresMock,
          ).toHaveBeenCalledExactlyOnceWith([
            {
              stockLocationId: StockLocationFixtures.any.id,
              storeId: StockLocationFixtures.any.storeId,
            },
            {
              stockLocationId: StockLocationFixtures.withNameLisbonShop.id,
              storeId: StockLocationFixtures.any.storeId,
            },
          ]);
        });

        it('should call stockLocationPersistenceOutputPort.deleteMany()', () => {
          expect(
            stockLocationPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the store has no stock location with the id', () => {
        let errorFixture: StockLocationNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new StockLocationNotFoundError();

          assertStockLocationsOfStoresMock.mockRejectedValueOnce(errorFixture);

          try {
            await deleteManyStockLocationCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the scope service error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not call stockLocationPersistenceOutputPort.deleteMany()', () => {
          expect(
            stockLocationPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
