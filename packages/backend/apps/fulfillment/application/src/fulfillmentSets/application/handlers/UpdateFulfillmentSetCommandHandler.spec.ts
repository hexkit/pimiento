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
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.js';
import { FulfillmentSetNotFoundError } from '../models/FulfillmentSetNotFoundError.js';
import { UpdateFulfillmentSetCommand } from '../models/UpdateFulfillmentSetCommand.js';
import { type FulfillmentSetPersistenceOutputPort } from '../ports/FulfillmentSetPersistenceOutputPort.js';
import { UpdateFulfillmentSetCommandHandler } from './UpdateFulfillmentSetCommandHandler.js';

describe(UpdateFulfillmentSetCommandHandler, () => {
  let assertStockLocationsOfStoresMock: ReturnType<typeof vitest.fn>;
  let fulfillmentSetPersistenceOutputPortMock: Mocked<FulfillmentSetPersistenceOutputPort>;
  let updateFulfillmentSetCommandHandler: UpdateFulfillmentSetCommandHandler;

  beforeAll(() => {
    assertStockLocationsOfStoresMock = vitest.fn();
    fulfillmentSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateFulfillmentSetCommandHandler = new UpdateFulfillmentSetCommandHandler(
      fulfillmentSetPersistenceOutputPortMock,
      {
        assertStockLocationsOfStores: assertStockLocationsOfStoresMock,
      } as unknown as StockLocationScopeService,
    );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateFulfillmentSetCommand]>([
      [
        'a malformed id',
        new UpdateFulfillmentSetCommand({
          id: 'not-a-uuid',
          storeId: FulfillmentSetFixtures.any.storeId,
        }),
      ],
      [
        'a malformed store id',
        new UpdateFulfillmentSetCommand({
          id: FulfillmentSetFixtures.any.id,
          storeId: 'not-a-uuid',
        }),
      ],
    ])(
      'having a command with %s',
      (_: string, commandFixture: UpdateFulfillmentSetCommand) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updateFulfillmentSetCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a FulfillmentSetNotFoundError', () => {
            expect(FulfillmentSetNotFoundError.is(thrown)).toBe(true);
          });

          it('should not call fulfillmentSetPersistenceOutputPort.update()', () => {
            expect(
              fulfillmentSetPersistenceOutputPortMock.update,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe('having a command without a stock location id', () => {
      describe('when called', () => {
        let commandFixture: UpdateFulfillmentSetCommand;

        beforeAll(async () => {
          commandFixture = new UpdateFulfillmentSetCommand({
            id: FulfillmentSetFixtures.any.id,
            name: 'Pickup',
            storeId: FulfillmentSetFixtures.any.storeId,
          });

          await updateFulfillmentSetCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call stockLocationScopeService.assertStockLocationsOfStores()', () => {
          expect(assertStockLocationsOfStoresMock).not.toHaveBeenCalled();
        });

        it('should call fulfillmentSetPersistenceOutputPort.update()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });
    });

    describe('having a command with a stock location id', () => {
      let commandFixture: UpdateFulfillmentSetCommand;

      beforeAll(() => {
        commandFixture = new UpdateFulfillmentSetCommand({
          id: FulfillmentSetFixtures.any.id,
          stockLocationId: FulfillmentSetFixtures.any.stockLocationId,
          storeId: FulfillmentSetFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result =
            await updateFulfillmentSetCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call stockLocationScopeService.assertStockLocationsOfStores()', () => {
          expect(
            assertStockLocationsOfStoresMock,
          ).toHaveBeenCalledExactlyOnceWith([
            {
              stockLocationId: FulfillmentSetFixtures.any.stockLocationId,
              storeId: FulfillmentSetFixtures.any.storeId,
            },
          ]);
        });

        it('should call fulfillmentSetPersistenceOutputPort.update()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.update,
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
            await updateFulfillmentSetCommandHandler.handle(commandFixture);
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

        it('should not call fulfillmentSetPersistenceOutputPort.update()', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
