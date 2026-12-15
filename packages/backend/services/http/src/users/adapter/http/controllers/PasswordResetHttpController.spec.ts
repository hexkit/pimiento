import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type UserSelfServiceInputPort } from '@pimiento/backend-auth-application';
import { type PasswordReset } from '@pimiento/backend-http';

import { PasswordResetHttpController } from './PasswordResetHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';

describe(PasswordResetHttpController, () => {
  let userSelfServiceInputPortMock: Mocked<
    Pick<UserSelfServiceInputPort, 'resetPassword'>
  >;
  let passwordResetHttpController: PasswordResetHttpController;

  beforeAll(() => {
    userSelfServiceInputPortMock = {
      resetPassword: vitest.fn(),
    };

    passwordResetHttpController = new PasswordResetHttpController(
      userSelfServiceInputPortMock as unknown as UserSelfServiceInputPort,
    );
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
        userSelfServiceInputPortMock.resetPassword.mockResolvedValueOnce(
          undefined,
        );

        result = await passwordResetHttpController.resetPassword(
          bodyFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.resetPassword() with the client address', () => {
        expect(
          userSelfServiceInputPortMock.resetPassword,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: CLIENT_ADDRESS,
          password: bodyFixture.password,
          token: bodyFixture.token,
        });
      });

      it('should return undefined, so the response has no body', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and userSelfServiceInputPort.resetPassword() rejects', () => {
      let errorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new Error('application error');

        userSelfServiceInputPortMock.resetPassword.mockRejectedValueOnce(
          errorFixture,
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

      it('should propagate the error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
