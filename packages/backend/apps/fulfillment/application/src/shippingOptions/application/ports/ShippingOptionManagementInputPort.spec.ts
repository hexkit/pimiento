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
import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.js';
import { CreateManyShippingOptionCommand } from '../models/CreateManyShippingOptionCommand.js';
import { type CreateShippingOptionCommand } from '../models/CreateShippingOptionCommand.js';
import { DeleteManyShippingOptionCommand } from '../models/DeleteManyShippingOptionCommand.js';
import { ShippingOptionFindQuery } from '../models/ShippingOptionFindQuery.js';
import { ShippingOptionNotFoundError } from '../models/ShippingOptionNotFoundError.js';
import { type ShippingOptionsToCreate } from '../models/ShippingOptionsToCreate.js';
import { type ShippingOptionToUpdate } from '../models/ShippingOptionToUpdate.js';
import { UpdateShippingOptionCommand } from '../models/UpdateShippingOptionCommand.js';
import { ShippingOptionManagementInputPort } from './ShippingOptionManagementInputPort.js';

describe(ShippingOptionManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let shippingOptionManagementInputPort: ShippingOptionManagementInputPort;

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

    shippingOptionManagementInputPort = new ShippingOptionManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having shipping options', () => {
      let shippingOptionsToCreateFixture: ShippingOptionsToCreate;

      beforeAll(() => {
        const { id: _, ...shippingOption }: CreateShippingOptionCommand =
          ShippingOptionFixtures.anyCreateCommand;

        shippingOptionsToCreateFixture = {
          shippingOptions: [shippingOption],
          storeId: ShippingOptionFixtures.any.storeId,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            ShippingOptionFixtures.any.id,
          );
          queryBusMock.send.mockResolvedValueOnce([ShippingOptionFixtures.any]);

          result = await shippingOptionManagementInputPort.createMany(
            shippingOptionsToCreateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyShippingOptionCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyShippingOptionCommand({
              shippingOptions: [ShippingOptionFixtures.anyCreateCommand],
              storeId: ShippingOptionFixtures.any.storeId,
            }),
          );
        });

        it('should find the shipping options by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ShippingOptionFindQuery({
              filters: { ids: [ShippingOptionFixtures.any.id] },
            }),
          );
        });

        it('should return the shipping options', () => {
          expect(result).toStrictEqual([ShippingOptionFixtures.any]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await shippingOptionManagementInputPort.createMany(
              shippingOptionsToCreateFixture,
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
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let propertiesFixture: DeleteManyShippingOptionCommand;
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            ids: [ShippingOptionFixtures.any.id],
            shippingProfileId: ShippingOptionFixtures.any.shippingProfileId,
            storeId: ShippingOptionFixtures.any.storeId,
          };

          result =
            await shippingOptionManagementInputPort.deleteMany(
              propertiesFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteManyShippingOptionCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyShippingOptionCommand(propertiesFixture),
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
        let propertiesFixture: ShippingOptionFindQuery;
        let shippingOptionsFixture: ShippingOption[];
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            filters: {
              shippingProfileIds: [
                ShippingOptionFixtures.any.shippingProfileId,
              ],
              storeIds: [ShippingOptionFixtures.any.storeId],
            },
            pagination: { page: 2, pageSize: 5 },
          };
          shippingOptionsFixture = [ShippingOptionFixtures.any];

          queryBusMock.send.mockResolvedValueOnce(shippingOptionsFixture);

          result =
            await shippingOptionManagementInputPort.findMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a ShippingOptionFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ShippingOptionFindQuery(propertiesFixture),
          );
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should return the shipping options', () => {
          expect(result).toBe(shippingOptionsFixture);
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a shipping option to update', () => {
      let shippingOptionToUpdateFixture: ShippingOptionToUpdate;

      beforeAll(() => {
        shippingOptionToUpdateFixture = {
          id: ShippingOptionFixtures.any.id,
          name: ShippingOptionFixtures.any.name,
          shippingProfileId: ShippingOptionFixtures.any.shippingProfileId,
          storeId: ShippingOptionFixtures.any.storeId,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ShippingOptionFixtures.any]);

          result = await shippingOptionManagementInputPort.update(
            shippingOptionToUpdateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateShippingOptionCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateShippingOptionCommand(shippingOptionToUpdateFixture),
          );
        });

        it('should find the shipping option of the store', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ShippingOptionFindQuery({
              filters: {
                ids: [ShippingOptionFixtures.any.id],
                shippingProfileIds: [
                  ShippingOptionFixtures.any.shippingProfileId,
                ],
                storeIds: [ShippingOptionFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the shipping option', () => {
          expect(result).toStrictEqual(ShippingOptionFixtures.any);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await shippingOptionManagementInputPort.update(
              shippingOptionToUpdateFixture,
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

      describe('when called, and the shipping option is deleted before it is read', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await shippingOptionManagementInputPort.update(
              shippingOptionToUpdateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ShippingOptionNotFoundError', () => {
          expect(ShippingOptionNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: ShippingOptionFindQuery;

      beforeAll(() => {
        propertiesFixture = new ShippingOptionFindQuery({
          filters: { ids: [ShippingOptionFixtures.any.id] },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ShippingOptionFixtures.any]);

          result =
            await shippingOptionManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the ShippingOptionFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(ShippingOptionFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result =
            await shippingOptionManagementInputPort.findOne(propertiesFixture);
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
