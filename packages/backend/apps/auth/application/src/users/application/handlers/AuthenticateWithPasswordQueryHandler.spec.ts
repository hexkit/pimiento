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
import { AuthenticateWithPasswordQuery } from '../models/AuthenticateWithPasswordQuery.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { EmailNotVerifiedError } from '../models/EmailNotVerifiedError.js';
import { type PasswordCredential } from '../models/PasswordCredential.js';
import { type PasswordHasherOutputPort } from '../ports/PasswordHasherOutputPort.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { AuthenticateWithPasswordQueryHandler } from './AuthenticateWithPasswordQueryHandler.js';

const DUMMY_HASH_FIXTURE: string =
  'scrypt$16384$8$1$ZHVtbXlzYWx0ZHVtbXlzYWx0$ZHVtbXk';
const UNKNOWN_EMAIL_FIXTURE: string = 'nobody@example.com';
const UNNORMALIZED_EMAIL_FIXTURE: string = '  JSmith@Example.com ';
const WRONG_PASSWORD_FIXTURE: string = 'wrong horse battery staple';

describe(AuthenticateWithPasswordQueryHandler, () => {
  let authenticateWithPasswordQueryHandler: AuthenticateWithPasswordQueryHandler;
  let passwordHasherOutputPortMock: Mocked<PasswordHasherOutputPort>;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;

  beforeAll(() => {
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

    authenticateWithPasswordQueryHandler =
      new AuthenticateWithPasswordQueryHandler(
        passwordHasherOutputPortMock,
        userPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having an unnormalized email and the right password', () => {
      describe('when called, and passwordHasherOutputPort.verify() resolves true', () => {
        let credentialFixture: PasswordCredential;
        let result: unknown;

        beforeAll(async () => {
          credentialFixture = UserFixtures.anyPasswordCredential;

          userPersistenceOutputPortMock.findPasswordCredentialByEmail.mockResolvedValueOnce(
            credentialFixture,
          );
          passwordHasherOutputPortMock.verify.mockResolvedValueOnce(true);

          result = await authenticateWithPasswordQueryHandler.handle(
            new AuthenticateWithPasswordQuery(
              UNNORMALIZED_EMAIL_FIXTURE,
              UserFixtures.anyPassword,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findPasswordCredentialByEmail() with the normalized email', () => {
          expect(
            userPersistenceOutputPortMock.findPasswordCredentialByEmail,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.any.email);
        });

        it('should call passwordHasherOutputPort.verify()', () => {
          expect(
            passwordHasherOutputPortMock.verify,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyPassword,
            credentialFixture.passwordHash,
          );
        });

        it('should not call passwordHasherOutputPort.dummyHash()', () => {
          expect(passwordHasherOutputPortMock.dummyHash).not.toHaveBeenCalled();
        });

        it('should return the credential user', () => {
          expect(result).toStrictEqual(credentialFixture.user);
        });
      });
    });

    describe('having a decomposed password', () => {
      describe('when called, and passwordHasherOutputPort.verify() resolves true', () => {
        let credentialFixture: PasswordCredential;
        let result: unknown;

        beforeAll(async () => {
          credentialFixture = UserFixtures.anyPasswordCredential;

          userPersistenceOutputPortMock.findPasswordCredentialByEmail.mockResolvedValueOnce(
            credentialFixture,
          );
          passwordHasherOutputPortMock.verify.mockResolvedValueOnce(true);

          result = await authenticateWithPasswordQueryHandler.handle(
            new AuthenticateWithPasswordQuery(
              UserFixtures.any.email,
              UserFixtures.withPasswordDecomposed,
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.verify() with the composed password', () => {
          expect(
            passwordHasherOutputPortMock.verify,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.withPasswordComposed,
            credentialFixture.passwordHash,
          );
        });

        it('should return the credential user', () => {
          expect(result).toStrictEqual(credentialFixture.user);
        });
      });
    });

    describe('having an unknown email', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findPasswordCredentialByEmail.mockResolvedValueOnce(
            null,
          );
          passwordHasherOutputPortMock.dummyHash.mockReturnValueOnce(
            DUMMY_HASH_FIXTURE,
          );
          passwordHasherOutputPortMock.verify.mockResolvedValueOnce(false);

          try {
            await authenticateWithPasswordQueryHandler.handle(
              new AuthenticateWithPasswordQuery(
                UNKNOWN_EMAIL_FIXTURE,
                UserFixtures.anyPassword,
              ),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.dummyHash()', () => {
          expect(
            passwordHasherOutputPortMock.dummyHash,
          ).toHaveBeenCalledExactlyOnceWith();
        });

        it('should call passwordHasherOutputPort.verify() with the dummy hash', () => {
          expect(
            passwordHasherOutputPortMock.verify,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyPassword,
            DUMMY_HASH_FIXTURE,
          );
        });

        it('should throw AuthenticationFailedError', () => {
          expect(thrown).toBeInstanceOf(AuthenticationFailedError);
        });
      });
    });

    describe('having the email of a user with no password', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findPasswordCredentialByEmail.mockResolvedValueOnce(
            null,
          );
          passwordHasherOutputPortMock.dummyHash.mockReturnValueOnce(
            DUMMY_HASH_FIXTURE,
          );
          passwordHasherOutputPortMock.verify.mockResolvedValueOnce(false);

          try {
            await authenticateWithPasswordQueryHandler.handle(
              new AuthenticateWithPasswordQuery(
                UserFixtures.withPasswordSetFalse.email,
                UserFixtures.anyPassword,
              ),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findPasswordCredentialByEmail()', () => {
          expect(
            userPersistenceOutputPortMock.findPasswordCredentialByEmail,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.withPasswordSetFalse.email,
          );
        });

        it('should call passwordHasherOutputPort.verify() with the dummy hash', () => {
          expect(
            passwordHasherOutputPortMock.verify,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyPassword,
            DUMMY_HASH_FIXTURE,
          );
        });

        it('should throw AuthenticationFailedError', () => {
          expect(thrown).toBeInstanceOf(AuthenticationFailedError);
        });
      });
    });

    describe('having a wrong password', () => {
      describe('when called, and passwordHasherOutputPort.verify() resolves false', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findPasswordCredentialByEmail.mockResolvedValueOnce(
            UserFixtures.anyPasswordCredential,
          );
          passwordHasherOutputPortMock.verify.mockResolvedValueOnce(false);

          try {
            await authenticateWithPasswordQueryHandler.handle(
              new AuthenticateWithPasswordQuery(
                UserFixtures.any.email,
                WRONG_PASSWORD_FIXTURE,
              ),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.verify()', () => {
          expect(
            passwordHasherOutputPortMock.verify,
          ).toHaveBeenCalledExactlyOnceWith(
            WRONG_PASSWORD_FIXTURE,
            UserFixtures.anyPasswordHash,
          );
        });

        it('should not call passwordHasherOutputPort.dummyHash()', () => {
          expect(passwordHasherOutputPortMock.dummyHash).not.toHaveBeenCalled();
        });

        it('should throw AuthenticationFailedError', () => {
          expect(thrown).toBeInstanceOf(AuthenticationFailedError);
        });
      });
    });

    describe('having the email of an unverified user and the right password', () => {
      describe('when called, and passwordHasherOutputPort.verify() resolves true', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findPasswordCredentialByEmail.mockResolvedValueOnce(
            UserFixtures.withEmailVerifiedFalsePasswordCredential,
          );
          passwordHasherOutputPortMock.verify.mockResolvedValueOnce(true);

          try {
            await authenticateWithPasswordQueryHandler.handle(
              new AuthenticateWithPasswordQuery(
                UserFixtures.any.email,
                UserFixtures.anyPassword,
              ),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw EmailNotVerifiedError', () => {
          expect(thrown).toBeInstanceOf(EmailNotVerifiedError);
        });
      });
    });

    describe('having the email of an unverified user and a wrong password', () => {
      describe('when called, and passwordHasherOutputPort.verify() resolves false', () => {
        let thrown: unknown;

        beforeAll(async () => {
          userPersistenceOutputPortMock.findPasswordCredentialByEmail.mockResolvedValueOnce(
            UserFixtures.withEmailVerifiedFalsePasswordCredential,
          );
          passwordHasherOutputPortMock.verify.mockResolvedValueOnce(false);

          try {
            await authenticateWithPasswordQueryHandler.handle(
              new AuthenticateWithPasswordQuery(
                UserFixtures.any.email,
                WRONG_PASSWORD_FIXTURE,
              ),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw AuthenticationFailedError', () => {
          expect(thrown).toBeInstanceOf(AuthenticationFailedError);
        });
      });
    });

    describe('having a password with an unpaired surrogate', () => {
      describe('when called', () => {
        let result: unknown;
        let thrown: unknown;

        beforeAll(async () => {
          try {
            result = await authenticateWithPasswordQueryHandler.handle(
              new AuthenticateWithPasswordQuery(
                UserFixtures.any.email,
                UserFixtures.withPasswordLoneSurrogate,
              ),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userPersistenceOutputPort.findPasswordCredentialByEmail()', () => {
          expect(
            userPersistenceOutputPortMock.findPasswordCredentialByEmail,
          ).not.toHaveBeenCalled();
        });

        it('should not call passwordHasherOutputPort.dummyHash()', () => {
          expect(passwordHasherOutputPortMock.dummyHash).not.toHaveBeenCalled();
        });

        it('should not call passwordHasherOutputPort.verify()', () => {
          expect(passwordHasherOutputPortMock.verify).not.toHaveBeenCalled();
        });

        it('should not return a user', () => {
          expect(result).toBeUndefined();
        });

        it('should throw AuthenticationFailedError', () => {
          expect(thrown).toBeInstanceOf(AuthenticationFailedError);
        });
      });
    });

    describe('having an email and a password', () => {
      describe('when called, and userPersistenceOutputPort.findPasswordCredentialByEmail() rejects', () => {
        let errorFixture: Error;
        let result: unknown;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          userPersistenceOutputPortMock.findPasswordCredentialByEmail.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            result = await authenticateWithPasswordQueryHandler.handle(
              new AuthenticateWithPasswordQuery(
                UserFixtures.any.email,
                UserFixtures.anyPassword,
              ),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call passwordHasherOutputPort.verify()', () => {
          expect(passwordHasherOutputPortMock.verify).not.toHaveBeenCalled();
        });

        it('should not return a user', () => {
          expect(result).toBeUndefined();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.findPasswordCredentialByEmail() resolves a credential, and passwordHasherOutputPort.verify() rejects', () => {
        let errorFixture: Error;
        let result: unknown;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('hasher failed');

          userPersistenceOutputPortMock.findPasswordCredentialByEmail.mockResolvedValueOnce(
            UserFixtures.anyPasswordCredential,
          );
          passwordHasherOutputPortMock.verify.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            result = await authenticateWithPasswordQueryHandler.handle(
              new AuthenticateWithPasswordQuery(
                UserFixtures.any.email,
                UserFixtures.anyPassword,
              ),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.verify()', () => {
          expect(
            passwordHasherOutputPortMock.verify,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyPassword,
            UserFixtures.anyPasswordHash,
          );
        });

        it('should not return a user', () => {
          expect(result).toBeUndefined();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.findPasswordCredentialByEmail() resolves null, and passwordHasherOutputPort.verify() rejects', () => {
        let errorFixture: Error;
        let result: unknown;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('hasher failed');

          userPersistenceOutputPortMock.findPasswordCredentialByEmail.mockResolvedValueOnce(
            null,
          );
          passwordHasherOutputPortMock.dummyHash.mockReturnValueOnce(
            DUMMY_HASH_FIXTURE,
          );
          passwordHasherOutputPortMock.verify.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            result = await authenticateWithPasswordQueryHandler.handle(
              new AuthenticateWithPasswordQuery(
                UNKNOWN_EMAIL_FIXTURE,
                UserFixtures.anyPassword,
              ),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.verify() with the dummy hash', () => {
          expect(
            passwordHasherOutputPortMock.verify,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyPassword,
            DUMMY_HASH_FIXTURE,
          );
        });

        it('should not return a user', () => {
          expect(result).toBeUndefined();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having an unknown email, the email of a user with no password, and a wrong password', () => {
      describe('when called for each', () => {
        let thrownList: unknown[];

        beforeAll(async () => {
          thrownList = [];

          userPersistenceOutputPortMock.findPasswordCredentialByEmail
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(UserFixtures.anyPasswordCredential);
          passwordHasherOutputPortMock.dummyHash
            .mockReturnValueOnce(DUMMY_HASH_FIXTURE)
            .mockReturnValueOnce(DUMMY_HASH_FIXTURE);
          passwordHasherOutputPortMock.verify
            .mockResolvedValueOnce(false)
            .mockResolvedValueOnce(false)
            .mockResolvedValueOnce(false);

          const queries: AuthenticateWithPasswordQuery[] = [
            new AuthenticateWithPasswordQuery(
              UNKNOWN_EMAIL_FIXTURE,
              UserFixtures.anyPassword,
            ),
            new AuthenticateWithPasswordQuery(
              UserFixtures.withPasswordSetFalse.email,
              UserFixtures.anyPassword,
            ),
            new AuthenticateWithPasswordQuery(
              UserFixtures.any.email,
              WRONG_PASSWORD_FIXTURE,
            ),
          ];

          for (const query of queries) {
            try {
              await authenticateWithPasswordQueryHandler.handle(query);
            } catch (error: unknown) {
              thrownList.push(error);
            }
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw three AuthenticationFailedError instances', () => {
          expect(thrownList).toStrictEqual([
            expect.any(AuthenticationFailedError),
            expect.any(AuthenticationFailedError),
            expect.any(AuthenticationFailedError),
          ]);
        });

        it('should throw errors of the same class', () => {
          expect(
            new Set(
              thrownList.map(
                (thrown: unknown): unknown => (thrown as Error).constructor,
              ),
            ).size,
          ).toBe(1);
        });

        it('should throw errors with the same message', () => {
          expect(
            new Set(
              thrownList.map(
                (thrown: unknown): string => (thrown as Error).message,
              ),
            ).size,
          ).toBe(1);
        });
      });
    });
  });
});
