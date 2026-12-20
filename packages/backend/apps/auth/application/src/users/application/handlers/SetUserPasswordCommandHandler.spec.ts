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
import { SetUserPasswordCommand } from '../models/SetUserPasswordCommand.js';
import { UserInvalidError } from '../models/UserInvalidError.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { type PasswordHasherOutputPort } from '../ports/PasswordHasherOutputPort.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { SetUserPasswordCommandHandler } from './SetUserPasswordCommandHandler.js';

describe(SetUserPasswordCommandHandler, () => {
  let passwordHasherOutputPortMock: Mocked<PasswordHasherOutputPort>;
  let setUserPasswordCommandHandler: SetUserPasswordCommandHandler;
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

    setUserPasswordCommandHandler = new SetUserPasswordCommandHandler(
      passwordHasherOutputPortMock,
      userPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a user id without hyphens', () => {
      describe('when called', () => {
        let commandFixture: SetUserPasswordCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new SetUserPasswordCommand(
            UserFixtures.withIdWithoutHyphens,
            UserFixtures.anyPassword,
          );

          try {
            await setUserPasswordCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserNotFoundError', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
        });

        it('should not call passwordHasherOutputPort.hash()', () => {
          expect(passwordHasherOutputPortMock.hash).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.setPassword()', () => {
          expect(
            userPersistenceOutputPortMock.setPassword,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a password of 7 code points', () => {
      describe('when called', () => {
        let commandFixture: SetUserPasswordCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new SetUserPasswordCommand(
            UserFixtures.any.id,
            UserFixtures.withPasswordOf7CodePoints,
          );

          try {
            await setUserPasswordCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserInvalidError', () => {
          expect(thrown).toBeInstanceOf(UserInvalidError);
        });

        it('should not call passwordHasherOutputPort.hash()', () => {
          expect(passwordHasherOutputPortMock.hash).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.setPassword()', () => {
          expect(
            userPersistenceOutputPortMock.setPassword,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a password of 8 code points with an unpaired surrogate', () => {
      describe('when called', () => {
        let commandFixture: SetUserPasswordCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new SetUserPasswordCommand(
            UserFixtures.any.id,
            UserFixtures.withPasswordLoneSurrogate,
          );

          try {
            await setUserPasswordCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw UserInvalidError', () => {
          expect(thrown).toBeInstanceOf(UserInvalidError);
        });

        it('should not call passwordHasherOutputPort.hash()', () => {
          expect(passwordHasherOutputPortMock.hash).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.setPassword()', () => {
          expect(
            userPersistenceOutputPortMock.setPassword,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a valid password', () => {
      let commandFixture: SetUserPasswordCommand;

      beforeAll(() => {
        commandFixture = new SetUserPasswordCommand(
          UserFixtures.any.id,
          UserFixtures.anyPassword,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.setPassword.mockResolvedValueOnce(
            undefined,
          );

          result = await setUserPasswordCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.hash()', () => {
          expect(
            passwordHasherOutputPortMock.hash,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyPassword);
        });

        it('should call userPersistenceOutputPort.setPassword()', () => {
          expect(
            userPersistenceOutputPortMock.setPassword,
          ).toHaveBeenCalledExactlyOnceWith(
            commandFixture.userId,
            UserFixtures.anyPasswordHash,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and passwordHasherOutputPort.hash() rejects', () => {
        let hashErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          hashErrorFixture = new Error('hash rejected');

          passwordHasherOutputPortMock.hash.mockRejectedValueOnce(
            hashErrorFixture,
          );

          try {
            await setUserPasswordCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the hash error', () => {
          expect(thrown).toBe(hashErrorFixture);
        });

        it('should not call userPersistenceOutputPort.setPassword()', () => {
          expect(
            userPersistenceOutputPortMock.setPassword,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and userPersistenceOutputPort.setPassword() rejects with UserNotFoundError', () => {
        let notFoundErrorFixture: UserNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          notFoundErrorFixture = new UserNotFoundError();

          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.setPassword.mockRejectedValueOnce(
            notFoundErrorFixture,
          );

          try {
            await setUserPasswordCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.setPassword()', () => {
          expect(
            userPersistenceOutputPortMock.setPassword,
          ).toHaveBeenCalledExactlyOnceWith(
            commandFixture.userId,
            UserFixtures.anyPasswordHash,
          );
        });

        it('should reject with the UserNotFoundError', () => {
          expect(thrown).toBe(notFoundErrorFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.setPassword() rejects with another error', () => {
        let persistenceErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          persistenceErrorFixture = new Error('persistence rejected');

          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.setPassword.mockRejectedValueOnce(
            persistenceErrorFixture,
          );

          try {
            await setUserPasswordCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the persistence error', () => {
          expect(thrown).toBe(persistenceErrorFixture);
        });
      });
    });

    describe('having a decomposed password', () => {
      describe('when called', () => {
        let commandFixture: SetUserPasswordCommand;

        beforeAll(async () => {
          commandFixture = new SetUserPasswordCommand(
            UserFixtures.any.id,
            UserFixtures.withPasswordDecomposed,
          );

          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.setPassword.mockResolvedValueOnce(
            undefined,
          );

          await setUserPasswordCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.hash() with the composed password', () => {
          expect(
            passwordHasherOutputPortMock.hash,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.withPasswordComposed);
        });

        it('should call userPersistenceOutputPort.setPassword()', () => {
          expect(
            userPersistenceOutputPortMock.setPassword,
          ).toHaveBeenCalledExactlyOnceWith(
            commandFixture.userId,
            UserFixtures.anyPasswordHash,
          );
        });
      });
    });
  });
});
