import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  AccessForbiddenError,
  type AccessTokenInputPort,
  AccessTokenInvalidError,
} from '@pimiento/backend-auth-application';

import { buildUserMessage } from '../../../../users/adapter/grpc/calculations/buildUserMessage.js';
import { UserFixtures } from '../../../../users/adapter/grpc/fixtures/UserFixtures.js';
import { AccessTokenFixtures } from '../fixtures/AccessTokenFixtures.js';
import { AccessTokenGrpcService } from './AccessTokenGrpcService.js';

describe(AccessTokenGrpcService, () => {
  let accessTokenInputPortMock: Mocked<
    Pick<AccessTokenInputPort, 'authenticate' | 'authenticateAdmin' | 'signOut'>
  >;
  let accessTokenGrpcService: AccessTokenGrpcService;

  beforeAll(() => {
    accessTokenInputPortMock = {
      authenticate: vitest.fn(),
      authenticateAdmin: vitest.fn(),
      signOut: vitest.fn(),
    };

    accessTokenGrpcService = new AccessTokenGrpcService(
      accessTokenInputPortMock as unknown as AccessTokenInputPort,
    );
  });

  describe('.authenticate', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenInputPortMock.authenticate.mockResolvedValueOnce(
          UserFixtures.any,
        );

        result = await accessTokenGrpcService.authenticate({
          request: {
            accessToken: AccessTokenFixtures.any,
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenInputPort.authenticate()', () => {
        expect(
          accessTokenInputPortMock.authenticate,
        ).toHaveBeenCalledExactlyOnceWith(AccessTokenFixtures.any);
      });

      it('should return the user message', () => {
        expect(result).toStrictEqual({
          user: buildUserMessage(UserFixtures.any),
        });
      });
    });

    describe('when called, and accessTokenInputPort.authenticate() rejects', () => {
      let errorFixture: AccessTokenInvalidError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new AccessTokenInvalidError();

        accessTokenInputPortMock.authenticate.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await accessTokenGrpcService.authenticate({
            request: {
              accessToken: AccessTokenFixtures.any,
            },
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.authenticateAdmin', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenInputPortMock.authenticateAdmin.mockResolvedValueOnce(
          UserFixtures.withRolesAdminAndMember,
        );

        result = await accessTokenGrpcService.authenticateAdmin({
          request: {
            accessToken: AccessTokenFixtures.any,
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenInputPort.authenticateAdmin()', () => {
        expect(
          accessTokenInputPortMock.authenticateAdmin,
        ).toHaveBeenCalledExactlyOnceWith(AccessTokenFixtures.any);
      });

      it('should return the user message', () => {
        expect(result).toStrictEqual({
          user: buildUserMessage(UserFixtures.withRolesAdminAndMember),
        });
      });
    });

    describe('when called, and accessTokenInputPort.authenticateAdmin() rejects', () => {
      let errorFixture: AccessForbiddenError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new AccessForbiddenError();

        accessTokenInputPortMock.authenticateAdmin.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await accessTokenGrpcService.authenticateAdmin({
            request: {
              accessToken: AccessTokenFixtures.any,
            },
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.signOut', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenInputPortMock.signOut.mockResolvedValueOnce(undefined);

        result = await accessTokenGrpcService.signOut({
          request: {
            accessToken: AccessTokenFixtures.any,
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenInputPort.signOut()', () => {
        expect(
          accessTokenInputPortMock.signOut,
        ).toHaveBeenCalledExactlyOnceWith(AccessTokenFixtures.any);
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });

    describe('when called, and accessTokenInputPort.signOut() rejects', () => {
      let errorFixture: AccessTokenInvalidError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new AccessTokenInvalidError();

        accessTokenInputPortMock.signOut.mockRejectedValueOnce(errorFixture);

        try {
          await accessTokenGrpcService.signOut({
            request: {
              accessToken: AccessTokenFixtures.any,
            },
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the error', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });
});
