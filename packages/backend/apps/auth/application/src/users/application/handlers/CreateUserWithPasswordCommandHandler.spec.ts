import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { CreateUserWithPasswordCommand } from '../models/CreateUserWithPasswordCommand.js';
import { UserEmailAlreadyUsedError } from '../models/UserEmailAlreadyUsedError.js';
import { UserInvalidError } from '../models/UserInvalidError.js';
import { type PasswordHasherOutputPort } from '../ports/PasswordHasherOutputPort.js';
import { type UserEventOutputPort } from '../ports/UserEventOutputPort.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { CreateUserWithPasswordCommandHandler } from './CreateUserWithPasswordCommandHandler.js';

const INVALID_EMAIL_FIXTURE: string = 'not-an-email';
const UNKNOWN_ROLE_FIXTURE: string = 'owner';
const UNNORMALIZED_EMAIL_FIXTURE: string = '  JSmith@Example.com ';

describe(CreateUserWithPasswordCommandHandler, () => {
  let createUserWithPasswordCommandHandler: CreateUserWithPasswordCommandHandler;
  let passwordHasherOutputPortMock: Mocked<PasswordHasherOutputPort>;
  let userEventOutputPortMock: Mocked<UserEventOutputPort>;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;

  beforeAll(() => {
    passwordHasherOutputPortMock = {
      dummyHash: vitest.fn(),
      hash: vitest.fn(),
      verify: vitest.fn(),
    };
    userEventOutputPortMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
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

    createUserWithPasswordCommandHandler =
      new CreateUserWithPasswordCommandHandler(
        passwordHasherOutputPortMock,
        userPersistenceOutputPortMock,
        userEventOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having an invalid email', () => {
      describe('when called', () => {
        let commandFixture: CreateUserWithPasswordCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateUserWithPasswordCommand(
            UserFixtures.any.id,
            INVALID_EMAIL_FIXTURE,
            UserFixtures.anyPassword,
            UserFixtures.withRolesMember,
          );

          try {
            await createUserWithPasswordCommandHandler.handle(commandFixture);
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

        it('should not call userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userPersistenceOutputPortMock.createWithPassword,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a password of 7 code points', () => {
      describe('when called', () => {
        let commandFixture: CreateUserWithPasswordCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateUserWithPasswordCommand(
            UserFixtures.any.id,
            UserFixtures.any.email,
            UserFixtures.withPasswordOf7CodePoints,
            UserFixtures.withRolesMember,
          );

          try {
            await createUserWithPasswordCommandHandler.handle(commandFixture);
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

        it('should not call userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userPersistenceOutputPortMock.createWithPassword,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a password of 8 code points with an unpaired surrogate', () => {
      describe('when called', () => {
        let commandFixture: CreateUserWithPasswordCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateUserWithPasswordCommand(
            UserFixtures.any.id,
            UserFixtures.any.email,
            UserFixtures.withPasswordLoneSurrogate,
            UserFixtures.withRolesMember,
          );

          try {
            await createUserWithPasswordCommandHandler.handle(commandFixture);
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

        it('should not call userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userPersistenceOutputPortMock.createWithPassword,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an empty role list', () => {
      describe('when called', () => {
        let commandFixture: CreateUserWithPasswordCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateUserWithPasswordCommand(
            UserFixtures.any.id,
            UserFixtures.any.email,
            UserFixtures.anyPassword,
            [],
          );

          try {
            await createUserWithPasswordCommandHandler.handle(commandFixture);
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

        it('should not call userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userPersistenceOutputPortMock.createWithPassword,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an unknown role', () => {
      describe('when called', () => {
        let commandFixture: CreateUserWithPasswordCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateUserWithPasswordCommand(
            UserFixtures.any.id,
            UserFixtures.any.email,
            UserFixtures.anyPassword,
            [UNKNOWN_ROLE_FIXTURE],
          );

          try {
            await createUserWithPasswordCommandHandler.handle(commandFixture);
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

        it('should not call userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userPersistenceOutputPortMock.createWithPassword,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a valid command with an unnormalized email', () => {
      let commandFixture: CreateUserWithPasswordCommand;
      let userFixture: UserWithEmailVerification;

      beforeAll(() => {
        userFixture = UserFixtures.any;
        commandFixture = new CreateUserWithPasswordCommand(
          userFixture.id,
          UNNORMALIZED_EMAIL_FIXTURE,
          UserFixtures.anyPassword,
          UserFixtures.withRolesAdminAndMember,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.createWithPassword.mockResolvedValueOnce(
            undefined,
          );

          result =
            await createUserWithPasswordCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.hash()', () => {
          expect(
            passwordHasherOutputPortMock.hash,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyPassword);
        });

        it('should call userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userPersistenceOutputPortMock.createWithPassword,
          ).toHaveBeenCalledExactlyOnceWith({
            email: userFixture.email,
            id: userFixture.id,
            passwordHash: UserFixtures.anyPasswordHash,
            roles: UserFixtures.withRolesAdminAndMember,
          });
        });

        it('should call userEventOutputPort.publishCreated()', () => {
          expect(
            userEventOutputPortMock.publishCreated,
          ).toHaveBeenCalledExactlyOnceWith([userFixture.id]);
        });

        it('should call userEventOutputPort.publishCreated() after userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userEventOutputPortMock.publishCreated.mock.invocationCallOrder[0],
          ).toBeGreaterThan(
            userPersistenceOutputPortMock.createWithPassword.mock
              .invocationCallOrder[0] as number,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.createWithPassword() rejects with UserEmailAlreadyUsedError', () => {
        let emailAlreadyUsedErrorFixture: UserEmailAlreadyUsedError;
        let thrown: unknown;

        beforeAll(async () => {
          emailAlreadyUsedErrorFixture = new UserEmailAlreadyUsedError();

          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.createWithPassword.mockRejectedValueOnce(
            emailAlreadyUsedErrorFixture,
          );

          try {
            await createUserWithPasswordCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the UserEmailAlreadyUsedError', () => {
          expect(thrown).toBe(emailAlreadyUsedErrorFixture);
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });

      describe('when called, and userEventOutputPort.publishCreated() rejects', () => {
        let publishErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          publishErrorFixture = new Error('publish rejected');

          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.createWithPassword.mockResolvedValueOnce(
            undefined,
          );
          userEventOutputPortMock.publishCreated.mockRejectedValueOnce(
            publishErrorFixture,
          );

          try {
            await createUserWithPasswordCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the publish error', () => {
          expect(thrown).toBe(publishErrorFixture);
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
            await createUserWithPasswordCommandHandler.handle(commandFixture);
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

        it('should not call userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userPersistenceOutputPortMock.createWithPassword,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });

      describe('when called, and userPersistenceOutputPort.createWithPassword() rejects', () => {
        let persistenceErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          persistenceErrorFixture = new Error('persistence rejected');

          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.createWithPassword.mockRejectedValueOnce(
            persistenceErrorFixture,
          );

          try {
            await createUserWithPasswordCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userPersistenceOutputPortMock.createWithPassword,
          ).toHaveBeenCalledTimes(1);
        });

        it('should reject with the persistence error', () => {
          expect(thrown).toBe(persistenceErrorFixture);
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a decomposed password', () => {
      describe('when called', () => {
        let commandFixture: CreateUserWithPasswordCommand;

        beforeAll(async () => {
          commandFixture = new CreateUserWithPasswordCommand(
            UserFixtures.any.id,
            UserFixtures.any.email,
            UserFixtures.withPasswordDecomposed,
            UserFixtures.withRolesMember,
          );

          passwordHasherOutputPortMock.hash.mockResolvedValueOnce(
            UserFixtures.anyPasswordHash,
          );
          userPersistenceOutputPortMock.createWithPassword.mockResolvedValueOnce(
            undefined,
          );

          await createUserWithPasswordCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call passwordHasherOutputPort.hash() with the composed password', () => {
          expect(
            passwordHasherOutputPortMock.hash,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.withPasswordComposed);
        });

        it('should call userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userPersistenceOutputPortMock.createWithPassword,
          ).toHaveBeenCalledExactlyOnceWith({
            email: UserFixtures.any.email,
            id: UserFixtures.any.id,
            passwordHash: UserFixtures.anyPasswordHash,
            roles: UserFixtures.withRolesMember,
          });
        });
      });
    });
  });
});
