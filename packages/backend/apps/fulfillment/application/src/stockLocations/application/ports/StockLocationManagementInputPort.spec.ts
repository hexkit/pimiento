import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';

import { type UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type StockLocation } from '../../domain/models/StockLocation.js';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.js';
import { CreateManyStockLocationCommand } from '../models/CreateManyStockLocationCommand.js';
import { DeleteManyStockLocationCommand } from '../models/DeleteManyStockLocationCommand.js';
import { StockLocationFindQuery } from '../models/StockLocationFindQuery.js';
import { StockLocationNotFoundError } from '../models/StockLocationNotFoundError.js';
import { type StockLocationToUpdate } from '../models/StockLocationToUpdate.js';
import { UpdateStockLocationCommand } from '../models/UpdateStockLocationCommand.js';
import { StockLocationManagementInputPort } from './StockLocationManagementInputPort.js';

describe(StockLocationManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let stockLocationManagementInputPort: StockLocationManagementInputPort;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };
    queryBusMock = {
      send: vitest.fn() as Mocked<QueryBus>['send'],
    };
    uuidV4GeneratorMock = {
      generate: vitest.fn(),
    };

    stockLocationManagementInputPort = new StockLocationManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having stock locations', () => {
      describe('when called', () => {
        let madridWarehouseFixture: StockLocation;
        let lisbonShopFixture: StockLocation;
        let result: unknown;

        beforeAll(async () => {
          madridWarehouseFixture = StockLocationFixtures.any;
          lisbonShopFixture = StockLocationFixtures.withNameLisbonShop;

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(madridWarehouseFixture.id)
            .mockReturnValueOnce(lisbonShopFixture.id);
          queryBusMock.send.mockResolvedValueOnce([
            madridWarehouseFixture,
            lisbonShopFixture,
          ]);

          result = await stockLocationManagementInputPort.createMany([
            {
              address: madridWarehouseFixture.address,
              name: madridWarehouseFixture.name,
              storeId: madridWarehouseFixture.storeId,
            },
            {
              address: lisbonShopFixture.address,
              name: lisbonShopFixture.name,
              storeId: lisbonShopFixture.storeId,
            },
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyStockLocationCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyStockLocationCommand([
              {
                address: madridWarehouseFixture.address,
                id: madridWarehouseFixture.id,
                name: madridWarehouseFixture.name,
                storeId: madridWarehouseFixture.storeId,
              },
              {
                address: lisbonShopFixture.address,
                id: lisbonShopFixture.id,
                name: lisbonShopFixture.name,
                storeId: lisbonShopFixture.storeId,
              },
            ]),
          );
        });

        it('should find the stock locations by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new StockLocationFindQuery({
              filters: {
                ids: [madridWarehouseFixture.id, lisbonShopFixture.id],
              },
            }),
          );
        });

        it('should return the stock locations', () => {
          expect(result).toStrictEqual([
            madridWarehouseFixture,
            lisbonShopFixture,
          ]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            StockLocationFixtures.any.id,
          );
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await stockLocationManagementInputPort.createMany([
              {
                address: StockLocationFixtures.any.address,
                name: StockLocationFixtures.any.name,
                storeId: StockLocationFixtures.any.storeId,
              },
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe('having no stock locations', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await stockLocationManagementInputPort.createMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty CreateManyStockLocationCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyStockLocationCommand([]),
          );
        });

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should find stock locations with an empty id list', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new StockLocationFindQuery({
              filters: {
                ids: [],
              },
            }),
          );
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let propertiesFixture: DeleteManyStockLocationCommand;
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            ids: [
              StockLocationFixtures.any.id,
              StockLocationFixtures.withNameLisbonShop.id,
            ],
            storeId: StockLocationFixtures.any.storeId,
          };

          result =
            await stockLocationManagementInputPort.deleteMany(
              propertiesFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteManyStockLocationCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyStockLocationCommand(propertiesFixture),
          );
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having a query', () => {
      describe('when called', () => {
        let propertiesFixture: StockLocationFindQuery;
        let stockLocationsFixture: StockLocation[];
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            filters: {
              nameLike: 'Frag',
              storeIds: [StockLocationFixtures.any.storeId],
            },
            pagination: { page: 2, pageSize: 5 },
          };
          stockLocationsFixture = [StockLocationFixtures.withNameLisbonShop];

          queryBusMock.send.mockResolvedValueOnce(stockLocationsFixture);

          result =
            await stockLocationManagementInputPort.findMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a StockLocationFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new StockLocationFindQuery(propertiesFixture),
          );
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should return the stock locations', () => {
          expect(result).toBe(stockLocationsFixture);
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a stock location to update', () => {
      let stockLocationToUpdateFixture: StockLocationToUpdate;

      beforeAll(() => {
        stockLocationToUpdateFixture = {
          address: StockLocationFixtures.any.address,
          id: StockLocationFixtures.any.id,
          name: StockLocationFixtures.any.name,
          storeId: StockLocationFixtures.any.storeId,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([StockLocationFixtures.any]);

          result = await stockLocationManagementInputPort.update(
            stockLocationToUpdateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateStockLocationCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateStockLocationCommand(stockLocationToUpdateFixture),
          );
        });

        it('should find the stock location of the store', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new StockLocationFindQuery({
              filters: {
                ids: [StockLocationFixtures.any.id],
                storeIds: [StockLocationFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the stock location', () => {
          expect(result).toStrictEqual(StockLocationFixtures.any);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await stockLocationManagementInputPort.update(
              stockLocationToUpdateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the stock location is deleted before it is read', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await stockLocationManagementInputPort.update(
              stockLocationToUpdateFixture,
            );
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
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: StockLocationFindQuery;

      beforeAll(() => {
        propertiesFixture = new StockLocationFindQuery({
          filters: { ids: [StockLocationFixtures.any.id] },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([StockLocationFixtures.any]);

          result =
            await stockLocationManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the StockLocationFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(StockLocationFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result =
            await stockLocationManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });
});
