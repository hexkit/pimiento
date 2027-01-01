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
import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.js';
import { CreateManyFulfillmentSetCommand } from '../models/CreateManyFulfillmentSetCommand.js';
import { DeleteManyFulfillmentSetCommand } from '../models/DeleteManyFulfillmentSetCommand.js';
import { FulfillmentSetFindQuery } from '../models/FulfillmentSetFindQuery.js';
import { FulfillmentSetNotFoundError } from '../models/FulfillmentSetNotFoundError.js';
import { type FulfillmentSetToUpdate } from '../models/FulfillmentSetToUpdate.js';
import { UpdateFulfillmentSetCommand } from '../models/UpdateFulfillmentSetCommand.js';
import { FulfillmentSetManagementInputPort } from './FulfillmentSetManagementInputPort.js';

describe(FulfillmentSetManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let fulfillmentSetManagementInputPort: FulfillmentSetManagementInputPort;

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

    fulfillmentSetManagementInputPort = new FulfillmentSetManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having fulfillment sets', () => {
      describe('when called', () => {
        let shippingFixture: FulfillmentSet;
        let pickupFixture: FulfillmentSet;
        let result: unknown;

        beforeAll(async () => {
          shippingFixture = FulfillmentSetFixtures.any;
          pickupFixture = FulfillmentSetFixtures.withNamePickup;

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(shippingFixture.id)
            .mockReturnValueOnce(pickupFixture.id);
          queryBusMock.send.mockResolvedValueOnce([
            shippingFixture,
            pickupFixture,
          ]);

          result = await fulfillmentSetManagementInputPort.createMany([
            {
              name: shippingFixture.name,
              stockLocationId: shippingFixture.stockLocationId,
              storeId: shippingFixture.storeId,
            },
            {
              name: pickupFixture.name,
              stockLocationId: pickupFixture.stockLocationId,
              storeId: pickupFixture.storeId,
            },
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyFulfillmentSetCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyFulfillmentSetCommand([
              {
                id: shippingFixture.id,
                name: shippingFixture.name,
                stockLocationId: shippingFixture.stockLocationId,
                storeId: shippingFixture.storeId,
              },
              {
                id: pickupFixture.id,
                name: pickupFixture.name,
                stockLocationId: pickupFixture.stockLocationId,
                storeId: pickupFixture.storeId,
              },
            ]),
          );
        });

        it('should find the fulfillment sets by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new FulfillmentSetFindQuery({
              filters: {
                ids: [shippingFixture.id, pickupFixture.id],
              },
            }),
          );
        });

        it('should return the fulfillment sets', () => {
          expect(result).toStrictEqual([shippingFixture, pickupFixture]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            FulfillmentSetFixtures.any.id,
          );
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await fulfillmentSetManagementInputPort.createMany([
              {
                name: FulfillmentSetFixtures.any.name,
                stockLocationId: FulfillmentSetFixtures.any.stockLocationId,
                storeId: FulfillmentSetFixtures.any.storeId,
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

    describe('having no fulfillment sets', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await fulfillmentSetManagementInputPort.createMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty CreateManyFulfillmentSetCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyFulfillmentSetCommand([]),
          );
        });

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should find fulfillment sets with an empty id list', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new FulfillmentSetFindQuery({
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
        let propertiesFixture: DeleteManyFulfillmentSetCommand;
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            ids: [
              FulfillmentSetFixtures.any.id,
              FulfillmentSetFixtures.withNamePickup.id,
            ],
            storeId: FulfillmentSetFixtures.any.storeId,
          };

          result =
            await fulfillmentSetManagementInputPort.deleteMany(
              propertiesFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteManyFulfillmentSetCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyFulfillmentSetCommand(propertiesFixture),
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
        let propertiesFixture: FulfillmentSetFindQuery;
        let fulfillmentSetsFixture: FulfillmentSet[];
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            filters: {
              nameLike: 'Pick',
              storeIds: [FulfillmentSetFixtures.any.storeId],
            },
            pagination: { page: 2, pageSize: 5 },
          };
          fulfillmentSetsFixture = [FulfillmentSetFixtures.withNamePickup];

          queryBusMock.send.mockResolvedValueOnce(fulfillmentSetsFixture);

          result =
            await fulfillmentSetManagementInputPort.findMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a FulfillmentSetFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new FulfillmentSetFindQuery(propertiesFixture),
          );
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should return the fulfillment sets', () => {
          expect(result).toBe(fulfillmentSetsFixture);
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a fulfillment set to update', () => {
      let fulfillmentSetToUpdateFixture: FulfillmentSetToUpdate;

      beforeAll(() => {
        fulfillmentSetToUpdateFixture = {
          id: FulfillmentSetFixtures.any.id,
          name: FulfillmentSetFixtures.any.name,
          storeId: FulfillmentSetFixtures.any.storeId,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([FulfillmentSetFixtures.any]);

          result = await fulfillmentSetManagementInputPort.update(
            fulfillmentSetToUpdateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateFulfillmentSetCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateFulfillmentSetCommand(fulfillmentSetToUpdateFixture),
          );
        });

        it('should find the fulfillment set of the store', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new FulfillmentSetFindQuery({
              filters: {
                ids: [FulfillmentSetFixtures.any.id],
                storeIds: [FulfillmentSetFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the fulfillment set', () => {
          expect(result).toStrictEqual(FulfillmentSetFixtures.any);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await fulfillmentSetManagementInputPort.update(
              fulfillmentSetToUpdateFixture,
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

      describe('when called, and the fulfillment set is deleted before it is read', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await fulfillmentSetManagementInputPort.update(
              fulfillmentSetToUpdateFixture,
            );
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
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: FulfillmentSetFindQuery;

      beforeAll(() => {
        propertiesFixture = new FulfillmentSetFindQuery({
          filters: { ids: [FulfillmentSetFixtures.any.id] },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([FulfillmentSetFixtures.any]);

          result =
            await fulfillmentSetManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the FulfillmentSetFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(FulfillmentSetFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result =
            await fulfillmentSetManagementInputPort.findOne(propertiesFixture);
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
