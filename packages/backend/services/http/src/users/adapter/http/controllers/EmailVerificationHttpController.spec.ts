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
  type SelfServiceVerifyEmailRequest,
  type SelfServiceVerifyEmailResponse,
  type UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type EmailVerification } from '@pimiento/backend-http';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { EmailVerificationHttpController } from './EmailVerificationHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';
const NOW_MILLISECONDS: number = 1_765_000_000_000;
const AUTH_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface UserSelfServiceClientMock {
  verifyEmail: Mock<
    GrpcUnaryMethod<
      SelfServiceVerifyEmailRequest,
      SelfServiceVerifyEmailResponse
    >
  >;
}

describe(EmailVerificationHttpController, () => {
  let userSelfServiceClientMock: UserSelfServiceClientMock;
  let emailVerificationHttpController: EmailVerificationHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    userSelfServiceClientMock = {
      verifyEmail: vitest.fn(),
    };

    emailVerificationHttpController = new EmailVerificationHttpController(
      userSelfServiceClientMock as unknown as UserSelfServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.verifyEmail', () => {
    let bodyFixture: EmailVerification;

    beforeAll(() => {
      bodyFixture = {
        token: 'q9Vb2Xc7Nf4Lk0Ws8Rt6Yp1Hm3Jd5Ga-Ze_Uo7Ix2Qv',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceClientMock.verifyEmail.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await emailVerificationHttpController.verifyEmail(
          bodyFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.verifyEmail() with the client address and the deadline', () => {
        expect(
          userSelfServiceClientMock.verifyEmail,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CLIENT_ADDRESS,
            token: bodyFixture.token,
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

    describe('when called, and userSelfServiceClient.verifyEmail() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture =
          GrpcServiceErrorFixtures.withInvalidEmailVerificationToken;

        userSelfServiceClientMock.verifyEmail.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await emailVerificationHttpController.verifyEmail(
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
