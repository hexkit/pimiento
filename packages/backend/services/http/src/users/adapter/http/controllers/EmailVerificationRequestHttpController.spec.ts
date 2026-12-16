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
  type RequestEmailVerificationRequest,
  type RequestEmailVerificationResponse,
  type UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type EmailVerificationRequest } from '@pimiento/backend-http';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { EmailVerificationRequestHttpController } from './EmailVerificationRequestHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';
const NOW_MILLISECONDS: number = 1_765_000_000_000;
const AUTH_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface UserSelfServiceClientMock {
  requestEmailVerification: Mock<
    GrpcUnaryMethod<
      RequestEmailVerificationRequest,
      RequestEmailVerificationResponse
    >
  >;
}

describe(EmailVerificationRequestHttpController, () => {
  let userSelfServiceClientMock: UserSelfServiceClientMock;
  let emailVerificationRequestHttpController: EmailVerificationRequestHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    userSelfServiceClientMock = {
      requestEmailVerification: vitest.fn(),
    };

    emailVerificationRequestHttpController =
      new EmailVerificationRequestHttpController(
        userSelfServiceClientMock as unknown as UserSelfServiceClient,
      );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.requestEmailVerification', () => {
    let bodyFixture: EmailVerificationRequest;

    beforeAll(() => {
      bodyFixture = {
        email: 'jsmith@example.com',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceClientMock.requestEmailVerification.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result =
          await emailVerificationRequestHttpController.requestEmailVerification(
            bodyFixture,
            CLIENT_ADDRESS,
          );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.requestEmailVerification() with the client address and the deadline', () => {
        expect(
          userSelfServiceClientMock.requestEmailVerification,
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

    describe('when called, and userSelfServiceClient.requestEmailVerification() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTooManyAttempts;

        userSelfServiceClientMock.requestEmailVerification.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await emailVerificationRequestHttpController.requestEmailVerification(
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
