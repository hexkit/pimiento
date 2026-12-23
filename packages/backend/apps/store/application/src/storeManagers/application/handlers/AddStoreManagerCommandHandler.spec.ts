import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { StoreNotFoundError } from '../../../stores/application/models/StoreNotFoundError.js';
import { UserDirectoryUnavailableError } from '../../../userDirectory/application/models/UserDirectoryUnavailableError.js';
import { type UserDirectoryOutputPort } from '../../../userDirectory/application/ports/UserDirectoryOutputPort.js';
import { type UserEntityRefPersistenceOutputPort } from '../../../userEntityRefs/application/ports/UserEntityRefPersistenceOutputPort.js';
import { StoreManagerFixtures } from '../fixtures/StoreManagerFixtures.js';
import { AddStoreManagerCommand } from '../models/AddStoreManagerCommand.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { type StoreManagerPersistenceOutputPort } from '../ports/StoreManagerPersistenceOutputPort.js';
import { type ExistingStoreIdResolver } from '../services/ExistingStoreIdResolver.js';
import { AddStoreManagerCommandHandler } from './AddStoreManagerCommandHandler.js';

describe(AddStoreManagerCommandHandler, () => {
  let addStoreManagerCommandHandler: AddStoreManagerCommandHandler;
  let existingStoreIdResolverMock: Mocked<
    Pick<ExistingStoreIdResolver, 'resolve'>
  >;
  let storeManagerPersistenceOutputPortMock: Mocked<StoreManagerPersistenceOutputPort>;
  let userDirectoryOutputPortMock: Mocked<UserDirectoryOutputPort>;
  let userEntityRefPersistenceOutputPortMock: Mocked<UserEntityRefPersistenceOutputPort>;

  beforeAll(() => {
    existingStoreIdResolverMock = {
      resolve: vitest.fn(),
    };
    storeManagerPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };
    userDirectoryOutputPortMock = {
      findExisting: vitest.fn(),
    };
    userEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    addStoreManagerCommandHandler = new AddStoreManagerCommandHandler(
      existingStoreIdResolverMock as Partial<
        Mocked<ExistingStoreIdResolver>
      > as Mocked<ExistingStoreIdResolver>,
      storeManagerPersistenceOutputPortMock,
      userDirectoryOutputPortMock,
      userEntityRefPersistenceOutputPortMock,
    );
  });

  async function handleCapturingError(
    command: AddStoreManagerCommand,
  ): Promise<unknown> {
    try {
      await addStoreManagerCommandHandler.handle(command);
    } catch (error: unknown) {
      return error;
    }

    return undefined;
  }

  describe('.handle', () => {
    describe('having a store id no store has', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          existingStoreIdResolverMock.resolve.mockRejectedValueOnce(
            new StoreNotFoundError(),
          );

          thrown = await handleCapturingError(
            new AddStoreManagerCommand(
              StoreManagerFixtures.any.storeId,
              StoreManagerFixtures.any.userId,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not resolve the user', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.findOne,
          ).not.toHaveBeenCalled();
          expect(
            userDirectoryOutputPortMock.findExisting,
          ).not.toHaveBeenCalled();
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having a malformed user id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          existingStoreIdResolverMock.resolve.mockResolvedValueOnce(
            StoreManagerFixtures.any.storeId,
          );

          thrown = await handleCapturingError(
            new AddStoreManagerCommand(
              StoreManagerFixtures.withUserIdMalformed.storeId,
              StoreManagerFixtures.withUserIdMalformed.userId,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not look for a reference', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.findOne,
          ).not.toHaveBeenCalled();
        });

        it('should throw a UserNotFoundError', () => {
          expect(UserNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having store and user ids in uppercase', () => {
      let commandFixture: AddStoreManagerCommand;

      beforeAll(() => {
        commandFixture = new AddStoreManagerCommand(
          StoreManagerFixtures.withIdsUppercase.storeId,
          StoreManagerFixtures.withIdsUppercase.userId,
        );
      });

      describe('when called, and the user has a reference', () => {
        let result: unknown;

        beforeAll(async () => {
          existingStoreIdResolverMock.resolve.mockResolvedValueOnce(
            StoreManagerFixtures.any.storeId,
          );
          userEntityRefPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            StoreManagerFixtures.any.userId,
          );

          result = await addStoreManagerCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call existingStoreIdResolver.resolve()', () => {
          expect(
            existingStoreIdResolverMock.resolve,
          ).toHaveBeenCalledExactlyOnceWith(
            StoreManagerFixtures.withIdsUppercase.storeId,
          );
        });

        it('should call userEntityRefPersistenceOutputPort.findOne() with the lowercase user id', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [StoreManagerFixtures.any.userId] },
          });
        });

        it('should not call auth', () => {
          expect(
            userDirectoryOutputPortMock.findExisting,
          ).not.toHaveBeenCalled();
        });

        it('should call storeManagerPersistenceOutputPort.add()', () => {
          expect(
            storeManagerPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith(StoreManagerFixtures.any);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the user has no reference but auth has the user', () => {
        beforeAll(async () => {
          existingStoreIdResolverMock.resolve.mockResolvedValueOnce(
            StoreManagerFixtures.any.storeId,
          );
          userEntityRefPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            null,
          );
          userDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            StoreManagerFixtures.any.userId,
          ]);
          userEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([
            StoreManagerFixtures.any.userId,
          ]);

          await addStoreManagerCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userDirectoryOutputPort.findExisting()', () => {
          expect(
            userDirectoryOutputPortMock.findExisting,
          ).toHaveBeenCalledExactlyOnceWith([StoreManagerFixtures.any.userId]);
        });

        it('should call userEntityRefPersistenceOutputPort.add()', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([StoreManagerFixtures.any.userId]);
        });

        it('should call storeManagerPersistenceOutputPort.add()', () => {
          expect(
            storeManagerPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith(StoreManagerFixtures.any);
        });
      });

      describe('when called, and neither the references nor auth have the user', () => {
        let thrown: unknown;

        beforeAll(async () => {
          existingStoreIdResolverMock.resolve.mockResolvedValueOnce(
            StoreManagerFixtures.any.storeId,
          );
          userEntityRefPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            null,
          );
          userDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([]);

          thrown = await handleCapturingError(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not record a reference or a manager', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
          expect(
            storeManagerPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should throw a UserNotFoundError', () => {
          expect(UserNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called, and auth has the user but a tombstone appeared meanwhile', () => {
        let thrown: unknown;

        beforeAll(async () => {
          existingStoreIdResolverMock.resolve.mockResolvedValueOnce(
            StoreManagerFixtures.any.storeId,
          );
          userEntityRefPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            null,
          );
          userDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            StoreManagerFixtures.any.userId,
          ]);
          userEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([]);

          thrown = await handleCapturingError(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not record a manager', () => {
          expect(
            storeManagerPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should throw a UserNotFoundError', () => {
          expect(UserNotFoundError.is(thrown)).toBe(true);
        });
      });

      describe('when called, and auth cannot be reached', () => {
        let errorFixture: UserDirectoryUnavailableError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new UserDirectoryUnavailableError();

          existingStoreIdResolverMock.resolve.mockResolvedValueOnce(
            StoreManagerFixtures.any.storeId,
          );
          userEntityRefPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            null,
          );
          userDirectoryOutputPortMock.findExisting.mockRejectedValueOnce(
            errorFixture,
          );

          thrown = await handleCapturingError(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not record a reference or a manager', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
          expect(
            storeManagerPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should throw the UserDirectoryUnavailableError', () => {
          expect(thrown).toBe(errorFixture);
        });
      });

      describe('when called, and storeManagerPersistenceOutputPort.add() rejects', () => {
        let errorFixture: UserNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new UserNotFoundError();

          existingStoreIdResolverMock.resolve.mockResolvedValueOnce(
            StoreManagerFixtures.any.storeId,
          );
          userEntityRefPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            StoreManagerFixtures.any.userId,
          );
          storeManagerPersistenceOutputPortMock.add.mockRejectedValueOnce(
            errorFixture,
          );

          thrown = await handleCapturingError(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
