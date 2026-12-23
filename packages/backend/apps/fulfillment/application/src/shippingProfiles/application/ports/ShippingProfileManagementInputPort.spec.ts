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
import { type ShippingProfile } from '../../domain/models/ShippingProfile.js';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.js';
import { CreateManyShippingProfileCommand } from '../models/CreateManyShippingProfileCommand.js';
import { DeleteManyShippingProfileCommand } from '../models/DeleteManyShippingProfileCommand.js';
import { ShippingProfileFindQuery } from '../models/ShippingProfileFindQuery.js';
import { ShippingProfileNotFoundError } from '../models/ShippingProfileNotFoundError.js';
import { type ShippingProfileToUpdate } from '../models/ShippingProfileToUpdate.js';
import { UpdateShippingProfileCommand } from '../models/UpdateShippingProfileCommand.js';
import { ShippingProfileManagementInputPort } from './ShippingProfileManagementInputPort.js';

describe(ShippingProfileManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let shippingProfileManagementInputPort: ShippingProfileManagementInputPort;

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

    shippingProfileManagementInputPort = new ShippingProfileManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having shipping profiles', () => {
      describe('when called', () => {
        let standardFixture: ShippingProfile;
        let fragileFixture: ShippingProfile;
        let result: unknown;

        beforeAll(async () => {
          standardFixture = ShippingProfileFixtures.any;
          fragileFixture = ShippingProfileFixtures.withNameFragile;

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(standardFixture.id)
            .mockReturnValueOnce(fragileFixture.id);
          queryBusMock.send.mockResolvedValueOnce([
            standardFixture,
            fragileFixture,
          ]);

          result = await shippingProfileManagementInputPort.createMany([
            {
              name: standardFixture.name,
              storeId: standardFixture.storeId,
            },
            {
              name: fragileFixture.name,
              storeId: fragileFixture.storeId,
            },
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyShippingProfileCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyShippingProfileCommand([
              {
                id: standardFixture.id,
                name: standardFixture.name,
                storeId: standardFixture.storeId,
              },
              {
                id: fragileFixture.id,
                name: fragileFixture.name,
                storeId: fragileFixture.storeId,
              },
            ]),
          );
        });

        it('should find the shipping profiles by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ShippingProfileFindQuery({
              filters: {
                ids: [standardFixture.id, fragileFixture.id],
              },
            }),
          );
        });

        it('should return the shipping profiles', () => {
          expect(result).toStrictEqual([standardFixture, fragileFixture]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            ShippingProfileFixtures.any.id,
          );
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await shippingProfileManagementInputPort.createMany([
              {
                name: ShippingProfileFixtures.any.name,
                storeId: ShippingProfileFixtures.any.storeId,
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

    describe('having no shipping profiles', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await shippingProfileManagementInputPort.createMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an empty CreateManyShippingProfileCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyShippingProfileCommand([]),
          );
        });

        it('should not generate an id', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should find shipping profiles with an empty id list', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ShippingProfileFindQuery({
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
        let propertiesFixture: DeleteManyShippingProfileCommand;
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            ids: [
              ShippingProfileFixtures.any.id,
              ShippingProfileFixtures.withNameFragile.id,
            ],
            storeId: ShippingProfileFixtures.any.storeId,
          };

          result =
            await shippingProfileManagementInputPort.deleteMany(
              propertiesFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteManyShippingProfileCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyShippingProfileCommand(propertiesFixture),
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
        let propertiesFixture: ShippingProfileFindQuery;
        let shippingProfilesFixture: ShippingProfile[];
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            filters: {
              nameLike: 'Frag',
              storeIds: [ShippingProfileFixtures.any.storeId],
            },
            pagination: { page: 2, pageSize: 5 },
          };
          shippingProfilesFixture = [ShippingProfileFixtures.withNameFragile];

          queryBusMock.send.mockResolvedValueOnce(shippingProfilesFixture);

          result =
            await shippingProfileManagementInputPort.findMany(
              propertiesFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a ShippingProfileFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ShippingProfileFindQuery(propertiesFixture),
          );
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should return the shipping profiles', () => {
          expect(result).toBe(shippingProfilesFixture);
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a shipping profile to update', () => {
      let shippingProfileToUpdateFixture: ShippingProfileToUpdate;

      beforeAll(() => {
        shippingProfileToUpdateFixture = {
          id: ShippingProfileFixtures.any.id,
          name: ShippingProfileFixtures.any.name,
          storeId: ShippingProfileFixtures.any.storeId,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([
            ShippingProfileFixtures.any,
          ]);

          result = await shippingProfileManagementInputPort.update(
            shippingProfileToUpdateFixture,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an UpdateShippingProfileCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateShippingProfileCommand(shippingProfileToUpdateFixture),
          );
        });

        it('should find the shipping profile of the store', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ShippingProfileFindQuery({
              filters: {
                ids: [ShippingProfileFixtures.any.id],
                storeIds: [ShippingProfileFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the shipping profile', () => {
          expect(result).toStrictEqual(ShippingProfileFixtures.any);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command bus rejected');

          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await shippingProfileManagementInputPort.update(
              shippingProfileToUpdateFixture,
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

      describe('when called, and the shipping profile is deleted before it is read', () => {
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await shippingProfileManagementInputPort.update(
              shippingProfileToUpdateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ShippingProfileNotFoundError', () => {
          expect(ShippingProfileNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: ShippingProfileFindQuery;

      beforeAll(() => {
        propertiesFixture = new ShippingProfileFindQuery({
          filters: { ids: [ShippingProfileFixtures.any.id] },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([
            ShippingProfileFixtures.any,
          ]);

          result =
            await shippingProfileManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the ShippingProfileFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(ShippingProfileFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result =
            await shippingProfileManagementInputPort.findOne(propertiesFixture);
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
