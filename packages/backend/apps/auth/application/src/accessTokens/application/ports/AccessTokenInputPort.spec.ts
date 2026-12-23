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

import { UserFixtures } from '../../../users/application/fixtures/UserFixtures.js';
import { UserFindQuery } from '../../../users/application/models/UserFindQuery.js';
import { UserRole } from '../../../users/domain/models/UserRole.js';
import { type UserWithCredentialVersion } from '../../../users/domain/models/UserWithCredentialVersion.js';
import { AccessTokenFixtures } from '../fixtures/AccessTokenFixtures.js';
import { AccessForbiddenError } from '../models/AccessForbiddenError.js';
import { AccessTokenFindQuery } from '../models/AccessTokenFindQuery.js';
import { AccessTokenInvalidError } from '../models/AccessTokenInvalidError.js';
import { RevokeAccessTokenCommand } from '../models/RevokeAccessTokenCommand.js';
import { AccessTokenInputPort } from './AccessTokenInputPort.js';

async function catchError(run: () => Promise<unknown>): Promise<unknown> {
  try {
    await run();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(AccessTokenInputPort, () => {
  let accessTokenInputPort: AccessTokenInputPort;
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };
    queryBusMock = {
      send: vitest.fn() as Mocked<QueryBus>['send'],
    };

    accessTokenInputPort = new AccessTokenInputPort(
      commandBusMock,
      queryBusMock,
    );
  });

  describe('.authenticate', () => {
    describe('when called, and the token and its user are found with the same credential version', () => {
      let userFixture: UserWithCredentialVersion;
      let result: unknown;

      beforeAll(async () => {
        userFixture = UserFixtures.any;

        queryBusMock.send
          .mockResolvedValueOnce([AccessTokenFixtures.anyRecord])
          .mockResolvedValueOnce([userFixture]);

        result = await accessTokenInputPort.authenticate(
          AccessTokenFixtures.any,
        );
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should find the token, then its user', () => {
        expect(queryBusMock.send.mock.calls).toStrictEqual([
          [
            new AccessTokenFindQuery({
              filters: { tokenHashes: [AccessTokenFixtures.anyHash] },
            }),
          ],
          [
            new UserFindQuery({
              filters: {
                ids: [AccessTokenFixtures.anyRecord.userId],
              },
            }),
          ],
        ]);
      });

      it('should return the user', () => {
        expect(result).toBe(userFixture);
      });
    });

    describe('when called, and the token is not found', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([]);

        thrown = await catchError(async () =>
          accessTokenInputPort.authenticate(AccessTokenFixtures.any),
        );
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should throw AccessTokenInvalidError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenInvalidError);
      });

      it('should not find the user', () => {
        expect(queryBusMock.send).toHaveBeenCalledTimes(1);
      });
    });

    describe('when called, and the user is not found', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send
          .mockResolvedValueOnce([AccessTokenFixtures.anyRecord])
          .mockResolvedValueOnce([]);

        thrown = await catchError(async () =>
          accessTokenInputPort.authenticate(AccessTokenFixtures.any),
        );
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should throw AccessTokenInvalidError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenInvalidError);
      });
    });

    describe('when called, and the user has another credential version', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send
          .mockResolvedValueOnce([
            AccessTokenFixtures.withCredentialVersionStaleRecord,
          ])
          .mockResolvedValueOnce([UserFixtures.any]);

        thrown = await catchError(async () =>
          accessTokenInputPort.authenticate(AccessTokenFixtures.any),
        );
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should throw AccessTokenInvalidError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenInvalidError);
      });
    });

    describe('having a malformed token', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          thrown = await catchError(async () =>
            accessTokenInputPort.authenticate(
              AccessTokenFixtures.withMalformedToken,
            ),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });

        it('should throw AccessTokenInvalidError', () => {
          expect(thrown).toBeInstanceOf(AccessTokenInvalidError);
        });
      });
    });
  });

  describe('.authenticateAdmin', () => {
    describe('when called, and the token belongs to an admin', () => {
      let userFixture: UserWithCredentialVersion;
      let result: unknown;

      beforeAll(async () => {
        userFixture = {
          ...UserFixtures.any,
          roles: UserFixtures.withRolesAdminAndMember,
        };

        queryBusMock.send
          .mockResolvedValueOnce([AccessTokenFixtures.anyRecord])
          .mockResolvedValueOnce([userFixture]);

        result = await accessTokenInputPort.authenticateAdmin(
          AccessTokenFixtures.any,
        );
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should return the user', () => {
        expect(result).toBe(userFixture);
      });
    });

    describe('when called, and the token belongs to a member who is not an admin', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send
          .mockResolvedValueOnce([AccessTokenFixtures.anyRecord])
          .mockResolvedValueOnce([
            {
              ...UserFixtures.any,
              roles: [UserRole.member],
            },
          ]);

        thrown = await catchError(async () =>
          accessTokenInputPort.authenticateAdmin(AccessTokenFixtures.any),
        );
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should throw AccessForbiddenError', () => {
        expect(thrown).toBeInstanceOf(AccessForbiddenError);
      });
    });

    describe('when called, and the token is not found', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([]);

        thrown = await catchError(async () =>
          accessTokenInputPort.authenticateAdmin(AccessTokenFixtures.any),
        );
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should throw AccessTokenInvalidError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenInvalidError);
      });
    });
  });

  describe('.signOut', () => {
    describe('when called, and the token is live', () => {
      let result: unknown;

      beforeAll(async () => {
        queryBusMock.send
          .mockResolvedValueOnce([AccessTokenFixtures.anyRecord])
          .mockResolvedValueOnce([UserFixtures.any]);
        commandBusMock.send.mockResolvedValueOnce(undefined);

        result = await accessTokenInputPort.signOut(AccessTokenFixtures.any);
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should send a RevokeAccessTokenCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new RevokeAccessTokenCommand(AccessTokenFixtures.any),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and the token is not found', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([]);

        thrown = await catchError(async () =>
          accessTokenInputPort.signOut(AccessTokenFixtures.any),
        );
      });

      afterAll(() => {
        vitest.resetAllMocks();
      });

      it('should throw AccessTokenInvalidError', () => {
        expect(thrown).toBeInstanceOf(AccessTokenInvalidError);
      });

      it('should not send a RevokeAccessTokenCommand', () => {
        expect(commandBusMock.send).not.toHaveBeenCalled();
      });
    });
  });
});
