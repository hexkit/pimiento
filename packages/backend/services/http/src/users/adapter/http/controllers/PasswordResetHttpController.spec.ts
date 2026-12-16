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
  type ResetPasswordRequest,
  type ResetPasswordResponse,
  type UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type PasswordReset } from '@pimiento/backend-http';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { PasswordResetHttpController } from './PasswordResetHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';
const NOW_MILLISECONDS: number = 1_765_000_000_000;
const AUTH_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface UserSelfServiceClientMock {
  resetPassword: Mock<
    GrpcUnaryMethod<ResetPasswordRequest, ResetPasswordResponse>
  >;
}

describe(PasswordResetHttpController, () => {
  let userSelfServiceClientMock: UserSelfServiceClientMock;
  let passwordResetHttpController: PasswordResetHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    userSelfServiceClientMock = {
      resetPassword: vitest.fn(),
    };

    passwordResetHttpController = new PasswordResetHttpController(
      userSelfServiceClientMock as unknown as UserSelfServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.resetPassword', () => {
    let bodyFixture: PasswordReset;

    beforeAll(() => {
      bodyFixture = {
        password: 'new-secret',
        token: 'Rk3Pw8Zx1Vb6Nm0Qa5Ls9Dt2Hy7Gc4Je-Uf_Oi3Kp8W',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        userSelfServiceClientMock.resetPassword.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await passwordResetHttpController.resetPassword(
          bodyFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceClient.resetPassword() with the client address and the deadline', () => {
        expect(
          userSelfServiceClientMock.resetPassword,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            clientAddress: CLIENT_ADDRESS,
            password: bodyFixture.password,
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

    describe('when called, and userSelfServiceClient.resetPassword() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidPasswordResetToken;

        userSelfServiceClientMock.resetPassword.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await passwordResetHttpController.resetPassword(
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
