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

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { AccessTokenFixtures } from '../../http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../http/fixtures/UserFixtures.js';
import { AUTH_GRPC_TIMEOUT_MILLISECONDS } from '../data/authGrpcTimeoutMilliseconds.js';
import { findAuthenticatedUserId } from './findAuthenticatedUserId.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface AccessTokenServiceClientMock {
  authenticate: Mock<
    GrpcUnaryMethod<AuthenticateRequest, AuthenticateResponse>
  >;
}

describe(findAuthenticatedUserId, () => {
  let accessTokenServiceClientMock: AccessTokenServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    accessTokenServiceClientMock = { authenticate: vitest.fn() };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('when called, and accessTokenServiceClient.authenticate() answers a user', () => {
    let result: unknown;

    beforeAll(async () => {
      accessTokenServiceClientMock.authenticate.mockImplementationOnce(
        answerGrpcUnaryWith({ user: UserFixtures.any }),
      );

      result = await findAuthenticatedUserId(
        accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
        AccessTokenFixtures.any,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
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

    it('should return the identifier of the user', () => {
      expect(result).toBe(UserFixtures.any.id);
    });
  });

  describe('when called, and accessTokenServiceClient.authenticate() fails', () => {
    let errorFixture: ServiceError;
    let thrown: unknown;

    beforeAll(async () => {
      errorFixture = GrpcServiceErrorFixtures.withUnavailable;
      accessTokenServiceClientMock.authenticate.mockImplementationOnce(
        failGrpcUnaryWith(errorFixture),
      );

      try {
        await findAuthenticatedUserId(
          accessTokenServiceClientMock as unknown as AccessTokenServiceClient,
          AccessTokenFixtures.any,
        );
      } catch (error: unknown) {
        thrown = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should throw the gRPC error', () => {
      expect(thrown).toBe(errorFixture);
    });
  });
});
