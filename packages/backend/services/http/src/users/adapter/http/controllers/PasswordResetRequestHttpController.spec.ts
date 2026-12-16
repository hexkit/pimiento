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
  type RequestPasswordResetRequest,
  type RequestPasswordResetResponse,
  type UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type PasswordResetRequest } from '@pimiento/backend-http';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { PasswordResetRequestHttpController } from './PasswordResetRequestHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';
const NOW_MILLISECONDS: number = 1_765_000_000_000;
const AUTH_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface UserSelfServiceClientMock {
  requestPasswordReset: Mock<
    GrpcUnaryMethod<RequestPasswordResetRequest, RequestPasswordResetResponse>
  >;
}

describe(PasswordResetRequestHttpController, () => {
  let userSelfServiceClientMock: UserSelfServiceClientMock;
  let passwordResetRequestHttpController: PasswordResetRequestHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    userSelfServiceClientMock = {
      requestPasswordReset: vitest.fn(),
    };

    passwordResetRequestHttpController = new PasswordResetRequestHttpController(
      userSelfServiceClientMock as unknown as UserSelfServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.requestPasswordReset', () => {
    let bodyFixture: PasswordResetRequest;

    beforeAll(() => {
      bodyFixture = {
        email: 'jsmith@example.com',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceClientMock.requestPasswordReset.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await passwordResetRequestHttpController.requestPasswordReset(
          bodyFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.requestPasswordReset() with the client address and the deadline', () => {
        expect(
          userSelfServiceClientMock.requestPasswordReset,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CLIENT_ADDRESS,
            email: bodyFixture.email,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + AUTH_GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return undefined, so the response has no body', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and userSelfServiceClient.requestPasswordReset() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withAttemptStoreUnavailable;

        userSelfServiceClientMock.requestPasswordReset.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await passwordResetRequestHttpController.requestPasswordReset(
            bodyFixture,
            CLIENT_ADDRESS,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
