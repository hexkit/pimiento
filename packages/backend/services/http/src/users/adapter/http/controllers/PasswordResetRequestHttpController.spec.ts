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
import { type PasswordResetRequest } from '@pimiento/backend-http';

import { PasswordResetRequestHttpController } from './PasswordResetRequestHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';

describe(PasswordResetRequestHttpController, () => {
  let userSelfServiceInputPortMock: Mocked<
    Pick<UserSelfServiceInputPort, 'requestPasswordReset'>
  >;
  let passwordResetRequestHttpController: PasswordResetRequestHttpController;

  beforeAll(() => {
    userSelfServiceInputPortMock = {
      requestPasswordReset: vitest.fn(),
    };

    passwordResetRequestHttpController = new PasswordResetRequestHttpController(
      userSelfServiceInputPortMock as unknown as UserSelfServiceInputPort,
    );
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
        userSelfServiceInputPortMock.requestPasswordReset.mockResolvedValueOnce(
          undefined,
        );

        result = await passwordResetRequestHttpController.requestPasswordReset(
          bodyFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.requestPasswordReset() with the client address', () => {
        expect(
          userSelfServiceInputPortMock.requestPasswordReset,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: CLIENT_ADDRESS,
          email: bodyFixture.email,
        });
      });

      it('should return undefined, so the response has no body', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and userSelfServiceInputPort.requestPasswordReset() rejects', () => {
      let errorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new Error('application error');

        userSelfServiceInputPortMock.requestPasswordReset.mockRejectedValueOnce(
          errorFixture,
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

      it('should propagate the error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
