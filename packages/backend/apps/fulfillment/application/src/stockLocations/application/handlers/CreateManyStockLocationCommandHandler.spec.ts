import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { StoreNotFoundError } from '../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.js';
import { CreateManyStockLocationCommand } from '../models/CreateManyStockLocationCommand.js';
import { type CreateStockLocationCommand } from '../models/CreateStockLocationCommand.js';
import { InvalidStockLocationError } from '../models/InvalidStockLocationError.js';
import { type StockLocationPersistenceOutputPort } from '../ports/StockLocationPersistenceOutputPort.js';
import { CreateManyStockLocationCommandHandler } from './CreateManyStockLocationCommandHandler.js';

describe(CreateManyStockLocationCommandHandler, () => {
  let resolveMock: ReturnType<typeof vitest.fn>;
  let stockLocationPersistenceOutputPortMock: Mocked<StockLocationPersistenceOutputPort>;
  let createManyStockLocationCommandHandler: CreateManyStockLocationCommandHandler;

  beforeAll(() => {
    resolveMock = vitest.fn();
    stockLocationPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    createManyStockLocationCommandHandler =
      new CreateManyStockLocationCommandHandler(
        stockLocationPersistenceOutputPortMock,
        { resolve: resolveMock } as unknown as StoreReferenceResolver,
      );
  });

  describe('.handle', () => {
    describe('having no stock locations', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await createManyStockLocationCommandHandler.handle(
            new CreateManyStockLocationCommand([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).not.toHaveBeenCalled();
        });

        it('should not call stockLocationPersistenceOutputPort.createMany()', () => {
          expect(
            stockLocationPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, CreateStockLocationCommand]>([
      ['a blank name', { ...StockLocationFixtures.any, name: ' ' }],
      ['an invalid address', StockLocationFixtures.withInvalidAddress],
    ])(
      'having a stock location with %s after a valid one',
      (_: string, stockLocationFixture: CreateStockLocationCommand) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await createManyStockLocationCommandHandler.handle(
                new CreateManyStockLocationCommand([
                  StockLocationFixtures.any,
                  stockLocationFixture,
                ]),
              );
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

          it('should not call stockLocationPersistenceOutputPort.createMany()', () => {
            expect(
              stockLocationPersistenceOutputPortMock.createMany,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );

    describe('having a stock location', () => {
      let commandFixture: CreateManyStockLocationCommand;

      beforeAll(() => {
        commandFixture = new CreateManyStockLocationCommand([
          {
            ...StockLocationFixtures.any,
            storeId: StockLocationFixtures.any.storeId.toUpperCase(),
          },
        ]);
      });

      describe('when called', () => {
        let resolvedFixture: CreateStockLocationCommand[];
        let result: unknown;

        beforeAll(async () => {
          resolvedFixture = [StockLocationFixtures.any];

          resolveMock.mockResolvedValueOnce(resolvedFixture);

          result =
            await createManyStockLocationCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeReferenceResolver.resolve()', () => {
          expect(resolveMock).toHaveBeenCalledExactlyOnceWith(
            commandFixture.stockLocations,
          );
        });

        it('should call stockLocationPersistenceOutputPort.createMany() with the resolved stock locations', () => {
          expect(
            stockLocationPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyStockLocationCommand(resolvedFixture),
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
            await createManyStockLocationCommandHandler.handle(commandFixture);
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

        it('should not call stockLocationPersistenceOutputPort.createMany()', () => {
          expect(
            stockLocationPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
