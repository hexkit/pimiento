import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { StockLocationNotFoundError } from '../../../stockLocations/application/models/StockLocationNotFoundError.js';
import { type StockLocationScopeService } from '../../../stockLocations/application/services/StockLocationScopeService.js';
import { type StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { StoreNotFoundError } from '../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.js';
import { type CreateFulfillmentSetCommand } from '../models/CreateFulfillmentSetCommand.js';
import { CreateManyFulfillmentSetCommand } from '../models/CreateManyFulfillmentSetCommand.js';
import { type FulfillmentSetPersistenceOutputPort } from '../ports/FulfillmentSetPersistenceOutputPort.js';
import { CreateManyFulfillmentSetCommandHandler } from './CreateManyFulfillmentSetCommandHandler.js';

function buildFulfillmentSetCommandFixture(
  storeId: string,
): CreateFulfillmentSetCommand {
  return {
    id: FulfillmentSetFixtures.any.id,
    name: FulfillmentSetFixtures.any.name,
    stockLocationId: FulfillmentSetFixtures.any.stockLocationId,
    storeId,
  };
}

describe(CreateManyFulfillmentSetCommandHandler, () => {
  let fulfillmentSetPersistenceOutputPortMock: Mocked<FulfillmentSetPersistenceOutputPort>;
  let assertStockLocationsOfStoresMock: ReturnType<typeof vitest.fn>;
  let resolveMock: ReturnType<typeof vitest.fn>;
  let createManyFulfillmentSetCommandHandler: CreateManyFulfillmentSetCommandHandler;

  beforeAll(() => {
    fulfillmentSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    assertStockLocationsOfStoresMock = vitest.fn();
    resolveMock = vitest.fn();

    createManyFulfillmentSetCommandHandler =
      new CreateManyFulfillmentSetCommandHandler(
        fulfillmentSetPersistenceOutputPortMock,
        { resolve: resolveMock } as unknown as StoreReferenceResolver,
        {
          assertStockLocationsOfStores: assertStockLocationsOfStoresMock,
        } as unknown as StockLocationScopeService,
      );
  });

  describe('.handle', () => {
    describe('having no fulfillment sets', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await createManyFulfillmentSetCommandHandler.handle(
            new CreateManyFulfillmentSetCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).not.toHaveBeenCalled();
        });

        it('should not call fulfillmentSetPersistenceOutputPort.createMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a fulfillment set', () => {
      let commandFixture: CreateManyFulfillmentSetCommand;

      beforeAll(() => {
        commandFixture = new CreateManyFulfillmentSetCommand([
          buildFulfillmentSetCommandFixture(
            FulfillmentSetFixtures.any.storeId.toUpperCase(),
          ),
        ]);
      });

      describe('when called', () => {
        let resolvedFixture: CreateFulfillmentSetCommand[];
        let result: unknown;

        beforeAll(async () => {
          resolvedFixture = [
            buildFulfillmentSetCommandFixture(
              FulfillmentSetFixtures.any.storeId,
            ),
          ];

          resolveMock.mockResolvedValueOnce(resolvedFixture);

          result =
            await createManyFulfillmentSetCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).toHaveBeenCalledExactlyOnceWith(
            commandFixture.fulfillmentSets,
          );
        });

        it('should call stockLocationScopeService.assertStockLocationsOfStores() with the resolved fulfillment sets', () => {
          expect(
            assertStockLocationsOfStoresMock,
          ).toHaveBeenCalledExactlyOnceWith(resolvedFixture);
        });

        it('should call fulfillmentSetPersistenceOutputPort.createMany() with the resolved fulfillment sets', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyFulfillmentSetCommand(resolvedFixture),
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
            await createManyFulfillmentSetCommandHandler.handle(commandFixture);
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

        it('should not call stockLocationScopeService.assertStockLocationsOfStores()', () => {
          expect(assertStockLocationsOfStoresMock).not.toHaveBeenCalled();
        });

        it('should not call fulfillmentSetPersistenceOutputPort.createMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the store has no stock location with the id', () => {
        let errorFixture: StockLocationNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new StockLocationNotFoundError();

          resolveMock.mockResolvedValueOnce(commandFixture.fulfillmentSets);
          assertStockLocationsOfStoresMock.mockRejectedValueOnce(errorFixture);

          try {
            await createManyFulfillmentSetCommandHandler.handle(commandFixture);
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

        it('should not call fulfillmentSetPersistenceOutputPort.createMany()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
