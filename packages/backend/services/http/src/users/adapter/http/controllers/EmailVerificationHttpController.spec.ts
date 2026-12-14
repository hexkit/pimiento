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
import { type EmailVerification } from '@pimiento/backend-http';

import { EmailVerificationHttpController } from './EmailVerificationHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';

describe(EmailVerificationHttpController, () => {
  let userSelfServiceInputPortMock: Mocked<
    Pick<UserSelfServiceInputPort, 'verifyEmail'>
  >;
  let emailVerificationHttpController: EmailVerificationHttpController;

  beforeAll(() => {
    userSelfServiceInputPortMock = {
      verifyEmail: vitest.fn(),
    };

    emailVerificationHttpController = new EmailVerificationHttpController(
      userSelfServiceInputPortMock as unknown as UserSelfServiceInputPort,
    );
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
        userSelfServiceInputPortMock.verifyEmail.mockResolvedValueOnce(
          undefined,
        );

        result = await emailVerificationHttpController.verifyEmail(
          bodyFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.verifyEmail() with the client address', () => {
        expect(
          userSelfServiceInputPortMock.verifyEmail,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: CLIENT_ADDRESS,
          token: bodyFixture.token,
        });
      });

      it('should return undefined, so the response has no body', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and userSelfServiceInputPort.verifyEmail() rejects', () => {
      let errorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new Error('application error');

        userSelfServiceInputPortMock.verifyEmail.mockRejectedValueOnce(
          errorFixture,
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

      it('should propagate the error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
