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
import { PasswordResetTokenInvalidError } from '../models/PasswordResetTokenInvalidError.js';
import { ResetPasswordCommand } from '../models/ResetPasswordCommand.js';
import { UserInvalidError } from '../models/UserInvalidError.js';
import { type PasswordHasherOutputPort } from '../ports/PasswordHasherOutputPort.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { ResetPasswordCommandHandler } from './ResetPasswordCommandHandler.js';

const NOW: Date = new Date('2026-12-15T12:30:00.000Z');

async function rejectionOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(ResetPasswordCommandHandler, () => {
  let passwordHasherOutputPortMock: Mocked<PasswordHasherOutputPort>;
  let resetPasswordCommandHandler: ResetPasswordCommandHandler;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW });

    passwordHasherOutputPortMock = {
      dummyHash: vitest.fn(),
      hash: vitest.fn(),
      verify: vitest.fn(),
    };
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

    resetPasswordCommandHandler = new ResetPasswordCommandHandler(
      passwordHasherOutputPortMock,
      userPersistenceOutputPortMock,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe.each<[string, string, string, unknown]>([
      [
        'a malformed token',
        UserFixtures.anyPasswordResetToken.slice(1),
        UserFixtures.anyPassword,
        PasswordResetTokenInvalidError,
      ],
      [
        'a password of 7 code points',
        UserFixtures.anyPasswordResetToken,
        UserFixtures.withPasswordOf7CodePoints,
        UserInvalidError,
      ],
    ])(
      'having %s',
      (
        _: string,
        tokenFixture: string,
        passwordFixture: string,
        expectedErrorType: unknown,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            thrown = await rejectionOf(
              resetPasswordCommandHandler.handle(
                new ResetPasswordCommand(tokenFixture, passwordFixture),
              ),
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call passwordHasherOutputPort.hash()', () => {
            expect(passwordHasherOutputPortMock.hash).not.toHaveBeenCalled();
          });

          it('should not call userPersistenceOutputPort.resetPassword()', () => {
            expect(
              userPersistenceOutputPortMock.resetPassword,
            ).not.toHaveBeenCalled();
          });

          it('should throw the expected error', () => {
            expect(thrown).toBeInstanceOf(expectedErrorType);
          });
        });
      },
    );

    describe('having a live token and a valid password', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.resetPassword.mockResolvedValueOnce(
            true,
          );

          result = await resetPasswordCommandHandler.handle(
            new ResetPasswordCommand(
              UserFixtures.anyPasswordResetToken,
              UserFixtures.anyPassword,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.hash() with the password', () => {
          expect(
            passwordHasherOutputPortMock.hash,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyPassword);
        });

        it('should call userPersistenceOutputPort.resetPassword() with the token hash, the password hash, and the current time', () => {
          expect(
            userPersistenceOutputPortMock.resetPassword,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyPasswordResetTokenHash,
            UserFixtures.anyPasswordHash,
            NOW,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.resetPassword() returns false', () => {
        let thrown: unknown;

        beforeAll(async () => {
          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.resetPassword.mockResolvedValueOnce(
            false,
          );

          thrown = await rejectionOf(
            resetPasswordCommandHandler.handle(
              new ResetPasswordCommand(
                UserFixtures.anyPasswordResetToken,
                UserFixtures.anyPassword,
              ),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw PasswordResetTokenInvalidError', () => {
          expect(thrown).toBeInstanceOf(PasswordResetTokenInvalidError);
        });
      });
    });

    describe('having a live token and a password in decomposed form', () => {
      describe('when called', () => {
        beforeAll(async () => {
          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.resetPassword.mockResolvedValueOnce(
            true,
          );

          await resetPasswordCommandHandler.handle(
            new ResetPasswordCommand(
              UserFixtures.anyPasswordResetToken,
              'café-latte',
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.hash() with the NFKC form', () => {
          expect(
            passwordHasherOutputPortMock.hash,
          ).toHaveBeenCalledExactlyOnceWith('café-latte');
        });
      });
    });
  });
});
