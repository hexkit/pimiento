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

import { StoreFixtures } from '../../../stores/application/fixtures/StoreFixtures.js';
import { StoreFindQuery } from '../../../stores/application/models/StoreFindQuery.js';
import { StoreNotFoundError } from '../../../stores/application/models/StoreNotFoundError.js';
import { type StoreManager } from '../../domain/models/StoreManager.js';
import { StoreManagerFixtures } from '../fixtures/StoreManagerFixtures.js';
import { AddStoreManagerCommand } from '../models/AddStoreManagerCommand.js';
import { RemoveStoreManagerCommand } from '../models/RemoveStoreManagerCommand.js';
import { StoreManagerFindQuery } from '../models/StoreManagerFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { StoreManagerManagementInputPort } from './StoreManagerManagementInputPort.js';

describe(StoreManagerManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let storeManagerManagementInputPort: StoreManagerManagementInputPort;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };
    queryBusMock = {
      send: vitest.fn(),
    } as Mocked<QueryBus>;

    storeManagerManagementInputPort = new StoreManagerManagementInputPort(
      commandBusMock,
      queryBusMock,
    );
  });

  describe('.add', () => {
    describe('having a store manager with ids in uppercase', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([StoreManagerFixtures.any]);

          result = await storeManagerManagementInputPort.add(
            StoreManagerFixtures.withIdsUppercase,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call commandBus.send()', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new AddStoreManagerCommand(
              StoreManagerFixtures.withIdsUppercase.storeId,
              StoreManagerFixtures.withIdsUppercase.userId,
            ),
          );
        });

        it('should call queryBus.send() to read the manager back', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new StoreManagerFindQuery({
              filters: {
                storeIds: [StoreManagerFixtures.withIdsUppercase.storeId],
                userIds: [StoreManagerFixtures.withIdsUppercase.userId],
              },
            }),
          );
        });

        it('should return the added manager', () => {
          expect(result).toStrictEqual(StoreManagerFixtures.any);
        });
      });

      describe('when called, and the manager is gone before it is read back', () => {
        let thrown: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([StoreFixtures.any]);

          try {
            await storeManagerManagementInputPort.add(
              StoreManagerFixtures.withIdsUppercase,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a UserNotFoundError', () => {
          expect(UserNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called, and the store is gone before the manager is read back', () => {
        let thrown: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]).mockResolvedValueOnce([]);

          try {
            await storeManagerManagementInputPort.add(
              StoreManagerFixtures.withIdsUppercase,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the manager, then the store', () => {
          expect(queryBusMock.send).toHaveBeenCalledTimes(2);
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            1,
            new StoreManagerFindQuery({
              filters: {
                storeIds: [StoreManagerFixtures.withIdsUppercase.storeId],
                userIds: [StoreManagerFixtures.withIdsUppercase.userId],
              },
            }),
          );
          expect(queryBusMock.send).toHaveBeenNthCalledWith(
            2,
            new StoreFindQuery({
              filters: { ids: [StoreManagerFixtures.withIdsUppercase.storeId] },
            }),
          );
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.remove', () => {
    describe('having a store manager', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);

          result = await storeManagerManagementInputPort.remove(
            StoreManagerFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call commandBus.send()', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new RemoveStoreManagerCommand(
              StoreManagerFixtures.any.storeId,
              StoreManagerFixtures.any.userId,
            ),
          );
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
        let managersFixture: StoreManager[];
        let propertiesFixture: StoreManagerFindQuery;
        let result: unknown;

        beforeAll(async () => {
          managersFixture = [StoreManagerFixtures.any];
          propertiesFixture = new StoreManagerFindQuery({
            filters: { storeIds: [StoreManagerFixtures.any.storeId] },
          });

          queryBusMock.send.mockResolvedValueOnce(managersFixture);

          result =
            await storeManagerManagementInputPort.findMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the StoreManagerFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the managers', () => {
          expect(result).toBe(managersFixture);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      let propertiesFixture: StoreManagerFindQuery;

      beforeAll(() => {
        propertiesFixture = new StoreManagerFindQuery({
          filters: {
            storeIds: [StoreManagerFixtures.any.storeId],
            userIds: [StoreManagerFixtures.any.userId],
          },
        });
      });

      describe('when called, and the query answers an entity', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([StoreManagerFixtures.any]);

          result =
            await storeManagerManagementInputPort.findOne(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the StoreManagerFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            propertiesFixture,
          );
        });

        it('should return the first entity', () => {
          expect(result).toStrictEqual(StoreManagerFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result =
            await storeManagerManagementInputPort.findOne(propertiesFixture);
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
