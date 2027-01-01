import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { UserNotFoundError } from '../../../userEntityRefs/application/models/UserNotFoundError.js';
import { type UserEntityRefPersistenceOutputPort } from '../../../userEntityRefs/application/ports/UserEntityRefPersistenceOutputPort.js';
import { type UserDirectoryOutputPort } from '../ports/UserDirectoryOutputPort.js';
import { UserReferenceResolver } from './UserReferenceResolver.js';

interface UserOwnedFixture {
  name: string;
  userId: string;
}

const USER_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

function buildUserOwnedFixture(userId: string): UserOwnedFixture {
  return { name: 'Standard', userId };
}

describe(UserReferenceResolver, () => {
  let userDirectoryOutputPortMock: Mocked<UserDirectoryOutputPort>;
  let userEntityRefPersistenceOutputPortMock: Mocked<UserEntityRefPersistenceOutputPort>;
  let userReferenceResolver: UserReferenceResolver;

  beforeAll(() => {
    userDirectoryOutputPortMock = {
      findExisting: vitest.fn(),
    };
    userEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    userReferenceResolver = new UserReferenceResolver(
      userDirectoryOutputPortMock,
      userEntityRefPersistenceOutputPortMock,
    );
  });

  describe('.resolve', () => {
    describe('having an item with a malformed user id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await userReferenceResolver.resolve(
              [buildUserOwnedFixture('not-a-uuid')],
              DEADLINE_FIXTURE,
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

        it('should not find user entity refs', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having two items of a referenced user, one with an uppercase user id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          userEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [USER_ID_FIXTURE],
          );

          result = await userReferenceResolver.resolve(
            [
              buildUserOwnedFixture(USER_ID_FIXTURE.toUpperCase()),
              buildUserOwnedFixture(USER_ID_FIXTURE),
            ],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the user entity ref once', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [USER_ID_FIXTURE] },
          });
        });

        it('should not ask the user directory', () => {
          expect(
            userDirectoryOutputPortMock.findExisting,
          ).not.toHaveBeenCalled();
        });

        it('should return the items with normalized user ids', () => {
          expect(result).toStrictEqual([
            buildUserOwnedFixture(USER_ID_FIXTURE),
            buildUserOwnedFixture(USER_ID_FIXTURE),
          ]);
        });
      });
    });

    describe('having an item of an unreferenced user', () => {
      describe('when called, and the user directory has the user', () => {
        let result: unknown;

        beforeAll(async () => {
          userEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          userDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            USER_ID_FIXTURE,
          ]);
          userEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([
            USER_ID_FIXTURE,
          ]);

          result = await userReferenceResolver.resolve(
            [buildUserOwnedFixture(USER_ID_FIXTURE)],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask the user directory', () => {
          expect(
            userDirectoryOutputPortMock.findExisting,
          ).toHaveBeenCalledExactlyOnceWith(
            [USER_ID_FIXTURE],
            DEADLINE_FIXTURE,
          );
        });

        it('should add the user entity ref', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([USER_ID_FIXTURE]);
        });

        it('should return the items', () => {
          expect(result).toStrictEqual([
            buildUserOwnedFixture(USER_ID_FIXTURE),
          ]);
        });
      });

      describe('when called, and the user directory does not have the user', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          userDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([]);

          try {
            await userReferenceResolver.resolve(
              [buildUserOwnedFixture(USER_ID_FIXTURE)],
              DEADLINE_FIXTURE,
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

        it('should not add a user entity ref', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the user gets a tombstone before the ref is added', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          userDirectoryOutputPortMock.findExisting.mockResolvedValueOnce([
            USER_ID_FIXTURE,
          ]);
          userEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([]);

          try {
            await userReferenceResolver.resolve(
              [buildUserOwnedFixture(USER_ID_FIXTURE)],
              DEADLINE_FIXTURE,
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

      describe('when called, and the user directory rejects', () => {
        let directoryErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          directoryErrorFixture = new Error('user directory rejected');

          userEntityRefPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );
          userDirectoryOutputPortMock.findExisting.mockRejectedValueOnce(
            directoryErrorFixture,
          );

          try {
            await userReferenceResolver.resolve(
              [buildUserOwnedFixture(USER_ID_FIXTURE)],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the directory error', () => {
          expect(thrown).toBe(directoryErrorFixture);
        });
      });
    });
  });
});
