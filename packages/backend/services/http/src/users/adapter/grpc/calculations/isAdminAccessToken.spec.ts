import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { Metadata, type ServiceError } from '@grpc/grpc-js';
import {
  type AccessTokenServiceClient,
  type AuthenticateAdminRequest,
  type AuthenticateAdminResponse,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { AccessTokenFixtures } from '../../http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../http/fixtures/UserFixtures.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../data/authGrpcTimeoutMilliseconds.js';
import { isAdminAccessToken } from './isAdminAccessToken.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticateAdmin: Mock<
    GrpcUnaryMethod<AuthenticateAdminRequest, AuthenticateAdminResponse>
  >;
}

describe(isAdminAccessToken, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = {
      authenticateAdmin: vitest.fn(),
    };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('when called, and accessTokenServiceClient.authenticateAdmin() answers a user', () => {
    let result: unknown;

    beforeAll(async () => {
      accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
        answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
      );

      result = await isAdminAccessToken(
        accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
        AccessTokenFixtures.any,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call accessTokenServiceClient.authenticateAdmin() with the deadline', () => {
      expect(
        accessTokenServiceClientMock.authenticateAdmin,
      ).toHaveBeenCalledExactlyOnceWith(
        { accessToken: AccessTokenFixtures.any },
        new Metadata(),
        { deadline: NOW_MILLISECONDS + AUTH_GRPC_TIMEOUT_MILLISECONDS },
        expect.any(Function),
      );
    });

    it('should return true', () => {
      expect(result).toBe(true);
    });
  });

  describe('when called, and accessTokenServiceClient.authenticateAdmin() fails with an ACCESS_FORBIDDEN failure', () => {
    let result: unknown;

    beforeAll(async () => {
      accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
        failGrpcUnaryWith(GrpcServiceErrorFixtures.withAccessForbidden),
      );

      result = await isAdminAccessToken(
        accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
        AccessTokenFixtures.any,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return false', () => {
      expect(result).toBe(false);
    });
  });

  describe.each<[string, ServiceError]>([
    [
      'an INVALID_ACCESS_TOKEN failure',
      GrpcServiceErrorFixtures.withInvalidAccessToken,
    ],
    ['a failure without details', GrpcServiceErrorFixtures.withUnavailable],
  ])(
    'when called, and accessTokenServiceClient.authenticateAdmin() fails with %s',
    (_: string, errorFixture: ServiceError) => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await isAdminAccessToken(
            accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
            AccessTokenFixtures.any,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the failure', () => {
        expect(result).toBe(errorFixture);
      });
    },
  );
});
