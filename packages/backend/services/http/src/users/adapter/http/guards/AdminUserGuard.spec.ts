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
import { type HonoRequest } from 'hono';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/authGrpcTimeoutMilliseconds.js';
import { AccessTokenFixtures } from '../fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { AdminUserGuard } from './AdminUserGuard.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticateAdmin: Mock<
    GrpcUnaryMethod<AuthenticateAdminRequest, AuthenticateAdminResponse>
  >;
}

interface HonoRequestMock {
  header: Mock<(name: string) => string | undefined>;
}

describe(AdminUserGuard, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let adminUserGuard: AdminUserGuard;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = {
      authenticateAdmin: vitest.fn(),
    };

    adminUserGuard = new AdminUserGuard(
      accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.activate', () => {
    let requestMock: HonoRequestMock;

    beforeAll(() => {
      requestMock = {
        header: vitest.fn(),
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        requestMock.header.mockReturnValueOnce(
          `Bearer ${AccessTokenFixtures.any}`,
        );
        accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.withRolesAdminAndMember }),
        );

        result = await adminUserGuard.activate(
          requestMock as unknown as HonoRequest,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call request.header()', () => {
        expect(requestMock.header).toHaveBeenCalledExactlyOnceWith(
          'authorization',
        );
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

    describe.each<[string, ServiceError]>([
      [
        'an INVALID_ACCESS_TOKEN failure',
        GrpcServiceErrorFixtures.withInvalidAccessToken,
      ],
      [
        'an ACCESS_FORBIDDEN failure',
        GrpcServiceErrorFixtures.withAccessForbidden,
      ],
    ])(
      'when called, and accessTokenServiceClient.authenticateAdmin() fails with %s',
      (_: string, errorFixture: ServiceError) => {
        let result: unknown;

        beforeAll(async () => {
          requestMock.header.mockReturnValueOnce(
            `Bearer ${AccessTokenFixtures.any}`,
          );
          accessTokenServiceClientMock.authenticateAdmin.mockImplementationOnce(
            failGrpcUnaryWith(errorFixture),
          );

          try {
            await adminUserGuard.activate(
              requestMock as unknown as HonoRequest,
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the rejection', () => {
          expect(result).toBe(errorFixture);
        });
      },
    );
  });
});
