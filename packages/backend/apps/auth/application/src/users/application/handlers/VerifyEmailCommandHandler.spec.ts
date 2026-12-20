import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { UserFixtures } from '../fixtures/UserFixtures.js';
import { EmailVerificationTokenInvalidError } from '../models/EmailVerificationTokenInvalidError.js';
import { VerifyEmailCommand } from '../models/VerifyEmailCommand.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { VerifyEmailCommandHandler } from './VerifyEmailCommandHandler.js';

const NOW: Date = new Date('2026-12-14T12:00:00.000Z');

async function rejectionOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(VerifyEmailCommandHandler, () => {
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;
  let verifyEmailCommandHandler: VerifyEmailCommandHandler;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW });

    userPersistenceOutputPortMock = {
      createWithOAuthIdentity: vitest.fn(),
      createWithPassword: vitest.fn(),
      deleteMany: vitest.fn(),
      find: vitest.fn(),
      findByEmail: vitest.fn(),
      findById: vitest.fn(),
      findByOAuthIdentity: vitest.fn(),
      findPasswordCredentialByEmail: vitest.fn(),
      linkOAuthIdentity: vitest.fn(),
      replaceEmailVerificationToken: vitest.fn(),
      replacePasswordResetToken: vitest.fn(),
      resetPassword: vitest.fn(),
      setPassword: vitest.fn(),
      takeOverWithOAuthIdentity: vitest.fn(),
      verifyEmail: vitest.fn(),
    };

    verifyEmailCommandHandler = new VerifyEmailCommandHandler(
      userPersistenceOutputPortMock,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having a malformed token', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          thrown = await rejectionOf(
            verifyEmailCommandHandler.handle(
              new VerifyEmailCommand(
                UserFixtures.anyEmailVerificationToken.slice(1),
              ),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.verifyEmail()', () => {
          expect(
            userPersistenceOutputPortMock.verifyEmail,
          ).not.toHaveBeenCalled();
        });

        it('should throw EmailVerificationTokenInvalidError', () => {
          expect(thrown).toBeInstanceOf(EmailVerificationTokenInvalidError);
        });
      });
    });

    describe('having a well-formed token', () => {
      describe('when called, and userPersistenceOutputPort.verifyEmail() returns false', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.verifyEmail.mockResolvedValueOnce(
            false,
          );

          thrown = await rejectionOf(
            verifyEmailCommandHandler.handle(
              new VerifyEmailCommand(UserFixtures.anyEmailVerificationToken),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw EmailVerificationTokenInvalidError', () => {
          expect(thrown).toBeInstanceOf(EmailVerificationTokenInvalidError);
        });
      });

      describe('when called, and userPersistenceOutputPort.verifyEmail() returns true', () => {
        let result: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.verifyEmail.mockResolvedValueOnce(true);

          result = await verifyEmailCommandHandler.handle(
            new VerifyEmailCommand(UserFixtures.anyEmailVerificationToken),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.verifyEmail() with the token hash and the current time', () => {
          expect(
            userPersistenceOutputPortMock.verifyEmail,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyEmailVerificationTokenHash,
            NOW,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});
