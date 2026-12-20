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

import { type StoreManager } from '../../domain/models/StoreManager.js';
import { StoreManagerFixtures } from '../fixtures/StoreManagerFixtures.js';
import { AddStoreManagerCommand } from '../models/AddStoreManagerCommand.js';
import { RemoveStoreManagerCommand } from '../models/RemoveStoreManagerCommand.js';
import { StoreManagerListQuery } from '../models/StoreManagerListQuery.js';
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
          queryBusMock.send.mockResolvedValueOnce([
            StoreManagerFixtures.withUserOther,
            StoreManagerFixtures.any,
          ]);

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

        it('should call queryBus.send() to read the managers back', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new StoreManagerListQuery(
              StoreManagerFixtures.withIdsUppercase.storeId,
            ),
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
          queryBusMock.send.mockResolvedValueOnce([
            StoreManagerFixtures.withUserOther,
          ]);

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

  describe('.list', () => {
    describe('having a store id', () => {
      describe('when called', () => {
        let managersFixture: StoreManager[];
        let result: unknown;

        beforeAll(async () => {
          managersFixture = [StoreManagerFixtures.any];

          queryBusMock.send.mockResolvedValueOnce(managersFixture);

          result = await storeManagerManagementInputPort.list(
            StoreManagerFixtures.any.storeId,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call queryBus.send()', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new StoreManagerListQuery(StoreManagerFixtures.any.storeId),
          );
        });

        it('should return the managers', () => {
          expect(result).toBe(managersFixture);
        });
      });
    });
  });
});
