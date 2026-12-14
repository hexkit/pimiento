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
import { type EmailVerificationRequest } from '@pimiento/backend-http';

import { EmailVerificationRequestHttpController } from './EmailVerificationRequestHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';

describe(EmailVerificationRequestHttpController, () => {
  let userSelfServiceInputPortMock: Mocked<
    Pick<UserSelfServiceInputPort, 'requestEmailVerification'>
  >;
  let emailVerificationRequestHttpController: EmailVerificationRequestHttpController;

  beforeAll(() => {
    userSelfServiceInputPortMock = {
      requestEmailVerification: vitest.fn(),
    };

    emailVerificationRequestHttpController =
      new EmailVerificationRequestHttpController(
        userSelfServiceInputPortMock as unknown as UserSelfServiceInputPort,
      );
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
        userSelfServiceInputPortMock.requestEmailVerification.mockResolvedValueOnce(
          undefined,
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

      it('should call userSelfServiceInputPort.requestEmailVerification() with the client address', () => {
        expect(
          userSelfServiceInputPortMock.requestEmailVerification,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: CLIENT_ADDRESS,
          email: bodyFixture.email,
        });
      });

      it('should return undefined, so the response has no body', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and userSelfServiceInputPort.requestEmailVerification() rejects', () => {
      let errorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new Error('application error');

        userSelfServiceInputPortMock.requestEmailVerification.mockRejectedValueOnce(
          errorFixture,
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

      it('should propagate the error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
