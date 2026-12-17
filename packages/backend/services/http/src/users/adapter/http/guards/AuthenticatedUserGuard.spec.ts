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
  type AuthenticateRequest,
  type AuthenticateResponse,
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
import { AuthenticatedUserGuard } from './AuthenticatedUserGuard.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
}

interface HonoRequestMock {
  header: Mock<(name: string) => string | undefined>;
}

describe(AuthenticatedUserGuard, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;
  let authenticatedUserGuard: AuthenticatedUserGuard;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = {
      authenticate: vitest.fn(),
    };

    authenticatedUserGuard = new AuthenticatedUserGuard(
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
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          answerGrpcUnaryWith({ user: UserFixtures.any }),
        );

        result = await authenticatedUserGuard.activate(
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

      it('should call accessTokenServiceClient.authenticate() with the deadline', () => {
        expect(
          accessTokenServiceClientMock.authenticate,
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

    describe('when called, and accessTokenServiceClient.authenticate() fails', () => {
      let errorFixture: ServiceError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidAccessToken;

        requestMock.header.mockReturnValueOnce(
          `Bearer ${AccessTokenFixtures.any}`,
        );
        accessTokenServiceClientMock.authenticate.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await authenticatedUserGuard.activate(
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
    });
  });
});
