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

import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { CreateStoreCommand } from '../models/CreateStoreCommand.js';
import { DeleteStoreCommand } from '../models/DeleteStoreCommand.js';
import { StoreFindQuery } from '../models/StoreFindQuery.js';
import { StoreNotFoundError } from '../models/StoreNotFoundError.js';
import { UpdateStoreCommand } from '../models/UpdateStoreCommand.js';
import { type UuidV4Generator } from '../services/UuidV4Generator.js';
import { StoreManagementInputPort } from './StoreManagementInputPort.js';

describe(StoreManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let storeManagementInputPort: StoreManagementInputPort;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    } as Partial<Mocked<CommandBus>> as Mocked<CommandBus>;
    queryBusMock = {
      send: vitest.fn(),
    } as Partial<Mocked<QueryBus>> as Mocked<QueryBus>;
    uuidV4GeneratorMock = {
      generate: vitest.fn(),
    };

    storeManagementInputPort = new StoreManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.create', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        uuidV4GeneratorMock.generate.mockReturnValueOnce(StoreFixtures.any.id);
        commandBusMock.send.mockResolvedValueOnce(undefined);
        queryBusMock.send.mockResolvedValueOnce([StoreFixtures.any]);

        result = await storeManagementInputPort.create(
          StoreFixtures.anyToCreate,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call commandBus.send() with a CreateStoreCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new CreateStoreCommand(StoreFixtures.any.id, StoreFixtures.any.name),
        );
      });

      it('should call queryBus.send() with a StoreFindQuery for the new id', () => {
        expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new StoreFindQuery({ filters: { ids: [StoreFixtures.any.id] } }),
        );
      });

      it('should return the store', () => {
        expect(result).toStrictEqual(StoreFixtures.any);
      });
    });

    describe('when called, and queryBus.send() finds no store', () => {
      let result: unknown;

      beforeAll(async () => {
        uuidV4GeneratorMock.generate.mockReturnValueOnce(StoreFixtures.any.id);
        commandBusMock.send.mockResolvedValueOnce(undefined);
        queryBusMock.send.mockResolvedValueOnce([]);

        try {
          await storeManagementInputPort.create(StoreFixtures.anyToCreate);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a StoreNotFoundError', () => {
        expect(result).toBeInstanceOf(StoreNotFoundError);
      });
    });

    describe('when called, and commandBus.send() rejects', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new Error('command rejected');

        uuidV4GeneratorMock.generate.mockReturnValueOnce(StoreFixtures.any.id);
        commandBusMock.send.mockRejectedValueOnce(errorFixture);

        try {
          await storeManagementInputPort.create(StoreFixtures.anyToCreate);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call queryBus.send()', () => {
        expect(queryBusMock.send).not.toHaveBeenCalled();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.update', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        commandBusMock.send.mockResolvedValueOnce(undefined);
        queryBusMock.send.mockResolvedValueOnce([
          StoreFixtures.withNameRenamed,
        ]);

        result = await storeManagementInputPort.update(
          StoreFixtures.anyToUpdate,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call commandBus.send() with an UpdateStoreCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new UpdateStoreCommand(
            StoreFixtures.anyToUpdate.id,
            StoreFixtures.anyToUpdate.name,
          ),
        );
      });

      it('should call queryBus.send() with a StoreFindQuery for the id', () => {
        expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new StoreFindQuery({
            filters: { ids: [StoreFixtures.anyToUpdate.id] },
          }),
        );
      });

      it('should return the store', () => {
        expect(result).toStrictEqual(StoreFixtures.withNameRenamed);
      });
    });

    describe('when called, and queryBus.send() finds no store', () => {
      let result: unknown;

      beforeAll(async () => {
        commandBusMock.send.mockResolvedValueOnce(undefined);
        queryBusMock.send.mockResolvedValueOnce([]);

        try {
          await storeManagementInputPort.update(StoreFixtures.anyToUpdate);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a StoreNotFoundError', () => {
        expect(result).toBeInstanceOf(StoreNotFoundError);
      });
    });
  });

  describe('.delete', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        commandBusMock.send.mockResolvedValueOnce(undefined);

        result = await storeManagementInputPort.delete(StoreFixtures.any.id);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call commandBus.send() with a DeleteStoreCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new DeleteStoreCommand(StoreFixtures.any.id),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.findMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([
          StoreFixtures.any,
          StoreFixtures.other,
        ]);

        result = await storeManagementInputPort.findMany({
          filters: { ids: [StoreFixtures.any.id, StoreFixtures.other.id] },
          pagination: { page: 2, pageSize: 20 },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call queryBus.send() with a StoreFindQuery', () => {
        expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new StoreFindQuery({
            filters: {
              ids: [StoreFixtures.any.id, StoreFixtures.other.id],
            },
            pagination: { page: 2, pageSize: 20 },
          }),
        );
      });

      it('should return the stores', () => {
        expect(result).toStrictEqual([StoreFixtures.any, StoreFixtures.other]);
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: StoreFindQuery;

      beforeAll(() => {
        propertiesFixture = new StoreFindQuery({
          filters: { ids: [StoreFixtures.any.id] },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([StoreFixtures.any]);

          result = await storeManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the StoreFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(StoreFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await storeManagementInputPort.findOne(propertiesFixture);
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
