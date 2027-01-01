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
import { InvalidStockLocationError } from '../models/InvalidStockLocationError.js';
import { StockLocationNotFoundError } from '../models/StockLocationNotFoundError.js';
import { UpdateStockLocationCommand } from '../models/UpdateStockLocationCommand.js';
import { type StockLocationPersistenceOutputPort } from '../ports/StockLocationPersistenceOutputPort.js';
import { UpdateStockLocationCommandHandler } from './UpdateStockLocationCommandHandler.js';

describe(UpdateStockLocationCommandHandler, () => {
  let stockLocationPersistenceOutputPortMock: Mocked<StockLocationPersistenceOutputPort>;
  let updateStockLocationCommandHandler: UpdateStockLocationCommandHandler;

  beforeAll(() => {
    stockLocationPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateStockLocationCommandHandler = new UpdateStockLocationCommandHandler(
      stockLocationPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateStockLocationCommand]>([
      [
        'a malformed id',
        new UpdateStockLocationCommand({
          id: 'not-a-uuid',
          name: 'Lisbon shop',
          storeId: StockLocationFixtures.any.storeId,
        }),
      ],
      [
        'a malformed store id',
        new UpdateStockLocationCommand({
          id: StockLocationFixtures.any.id,
          name: 'Lisbon shop',
          storeId: 'not-a-uuid',
        }),
      ],
    ])(
      'having a command with %s',
      (_: string, commandFixture: UpdateStockLocationCommand) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updateStockLocationCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a StockLocationNotFoundError', () => {
            expect(StockLocationNotFoundError.is(thrown)).toBe(true);
          });

          it('should not call stockLocationPersistenceOutputPort.update()', () => {
            expect(
              stockLocationPersistenceOutputPortMock.update,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe.each<[string, UpdateStockLocationCommand]>([
      [
        'a blank name',
        new UpdateStockLocationCommand({
          id: StockLocationFixtures.any.id,
          name: ' ',
          storeId: StockLocationFixtures.any.storeId,
        }),
      ],
      [
        'an invalid address',
        new UpdateStockLocationCommand({
          address: StockLocationFixtures.withInvalidAddress.address,
          id: StockLocationFixtures.any.id,
          storeId: StockLocationFixtures.any.storeId,
        }),
      ],
    ])(
      'having a command with %s',
      (_: string, commandFixture: UpdateStockLocationCommand) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updateStockLocationCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw an InvalidStockLocationError', () => {
            expect(InvalidStockLocationError.is(thrown)).toBe(true);
          });

          it('should not call stockLocationPersistenceOutputPort.update()', () => {
            expect(
              stockLocationPersistenceOutputPortMock.update,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe('having a command with an address', () => {
      describe('when called', () => {
        let commandFixture: UpdateStockLocationCommand;

        beforeAll(async () => {
          commandFixture = new UpdateStockLocationCommand({
            address: StockLocationFixtures.any.address,
            id: StockLocationFixtures.any.id,
            storeId: StockLocationFixtures.any.storeId,
          });

          await updateStockLocationCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call stockLocationPersistenceOutputPort.update()', () => {
          expect(
            stockLocationPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });
    });

    describe('having a command with well-formed ids', () => {
      let commandFixture: UpdateStockLocationCommand;

      beforeAll(() => {
        commandFixture = new UpdateStockLocationCommand({
          id: StockLocationFixtures.any.id,
          name: 'Lisbon shop',
          storeId: StockLocationFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result =
            await updateStockLocationCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call stockLocationPersistenceOutputPort.update()', () => {
          expect(
            stockLocationPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and stockLocationPersistenceOutputPort.update() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('port rejected');

          stockLocationPersistenceOutputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await updateStockLocationCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the port error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
