import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { UserFixtures } from '../fixtures/UserFixtures.js';
import { DeleteManyUsersCommand } from '../models/DeleteManyUsersCommand.js';
import { InvalidUserIdsError } from '../models/InvalidUserIdsError.js';
import { type UserEventOutputPort } from '../ports/UserEventOutputPort.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { DeleteManyUsersCommandHandler } from './DeleteManyUsersCommandHandler.js';

const UNKNOWN_USER_ID_FIXTURE: string = 'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d';

function buildIds(length: number): string[] {
  return Array.from({ length }, (): string => UserFixtures.any.id);
}

describe(DeleteManyUsersCommandHandler, () => {
  let deleteManyUsersCommandHandler: DeleteManyUsersCommandHandler;
  let userEventOutputPortMock: Mocked<UserEventOutputPort>;
  let userPersistenceOutputPortMock: Mocked<
    Pick<UserPersistenceOutputPort, 'deleteMany'>
  >;

  beforeAll(() => {
    userEventOutputPortMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
    };
    userPersistenceOutputPortMock = {
      deleteMany: vitest.fn(),
    };

    deleteManyUsersCommandHandler = new DeleteManyUsersCommandHandler(
      userEventOutputPortMock,
      userPersistenceOutputPortMock as Partial<
        Mocked<UserPersistenceOutputPort>
      > as Mocked<UserPersistenceOutputPort>,
    );
  });

  describe('.handle', () => {
    describe.each<[string, string[]]>([
      ['no ids', []],
      ['51 ids', buildIds(51)],
    ])('having %s', (_: string, idsFixture: string[]) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await deleteManyUsersCommandHandler.handle(
              new DeleteManyUsersCommand(idsFixture),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.deleteMany()', () => {
          expect(
            userPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw an InvalidUserIdsError', () => {
          expect(InvalidUserIdsError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await deleteManyUsersCommandHandler.handle(
            new DeleteManyUsersCommand([
              UserFixtures.withIdMalformed,
              UserFixtures.withIdWithoutHyphens,
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.deleteMany()', () => {
          expect(
            userPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishDeleted()', () => {
          expect(userEventOutputPortMock.publishDeleted).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having 50 ids in another case, a malformed one among them', () => {
      let idsFixture: string[];

      beforeAll(() => {
        idsFixture = [
          UserFixtures.withIdUppercase,
          UserFixtures.withIdMalformed,
          ...buildIds(47),
          UNKNOWN_USER_ID_FIXTURE,
        ];
      });

      describe('when called, and userPersistenceOutputPort.deleteMany() removes users', () => {
        let result: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.deleteMany.mockResolvedValueOnce([
            UserFixtures.any.id,
          ]);

          result = await deleteManyUsersCommandHandler.handle(
            new DeleteManyUsersCommand(idsFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.deleteMany() with the well-formed ids in lowercase', () => {
          expect(
            userPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith([
            UserFixtures.any.id,
            ...buildIds(47),
            UNKNOWN_USER_ID_FIXTURE,
          ]);
        });

        it('should call userEventOutputPort.publishDeleted() with the removed ids', () => {
          expect(
            userEventOutputPortMock.publishDeleted,
          ).toHaveBeenCalledExactlyOnceWith([UserFixtures.any.id]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.deleteMany() removes no user', () => {
        beforeAll(async () => {
          userPersistenceOutputPortMock.deleteMany.mockResolvedValueOnce([]);

          await deleteManyUsersCommandHandler.handle(
            new DeleteManyUsersCommand(idsFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userEventOutputPort.publishDeleted()', () => {
          expect(userEventOutputPortMock.publishDeleted).not.toHaveBeenCalled();
        });
      });

      describe('when called, and userPersistenceOutputPort.deleteMany() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          userPersistenceOutputPortMock.deleteMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await deleteManyUsersCommandHandler.handle(
              new DeleteManyUsersCommand(idsFixture),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userEventOutputPort.publishDeleted()', () => {
          expect(userEventOutputPortMock.publishDeleted).not.toHaveBeenCalled();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
