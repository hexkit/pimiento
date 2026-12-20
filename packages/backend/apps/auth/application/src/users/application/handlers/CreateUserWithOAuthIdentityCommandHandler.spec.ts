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
import { CreateUserWithOAuthIdentityCommand } from '../models/CreateUserWithOAuthIdentityCommand.js';
import { type OAuthIdTokenClaims } from '../models/OAuthIdTokenClaims.js';
import { OAuthProviderError } from '../models/OAuthProviderError.js';
import { UserEmailAlreadyUsedError } from '../models/UserEmailAlreadyUsedError.js';
import { UserInvalidError } from '../models/UserInvalidError.js';
import { type OAuthIdTokenOutputPort } from '../ports/OAuthIdTokenOutputPort.js';
import { type UserEventOutputPort } from '../ports/UserEventOutputPort.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { CreateUserWithOAuthIdentityCommandHandler } from './CreateUserWithOAuthIdentityCommandHandler.js';

const UNKNOWN_ROLE_FIXTURE: string = 'owner';

describe(CreateUserWithOAuthIdentityCommandHandler, () => {
  let createUserWithOAuthIdentityCommandHandler: CreateUserWithOAuthIdentityCommandHandler;
  let oauthIdTokenOutputPortMock: Mocked<OAuthIdTokenOutputPort>;
  let userEventOutputPortMock: Mocked<UserEventOutputPort>;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;

  beforeAll(() => {
    oauthIdTokenOutputPortMock = {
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

    createUserWithOAuthIdentityCommandHandler =
      new CreateUserWithOAuthIdentityCommandHandler(
        oauthIdTokenOutputPortMock,
        userPersistenceOutputPortMock,
        userEventOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having an empty role list', () => {
      describe('when called', () => {
        let commandFixture: CreateUserWithOAuthIdentityCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateUserWithOAuthIdentityCommand(
            UserFixtures.any.id,
            UserFixtures.anyIdentityId,
            UserFixtures.anyIdToken,
            [],
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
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

        it('should not call oauthIdTokenOutputPort.verify()', () => {
          expect(oauthIdTokenOutputPortMock.verify).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an unknown role', () => {
      describe('when called', () => {
        let commandFixture: CreateUserWithOAuthIdentityCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new CreateUserWithOAuthIdentityCommand(
            UserFixtures.any.id,
            UserFixtures.anyIdentityId,
            UserFixtures.anyIdToken,
            [UNKNOWN_ROLE_FIXTURE],
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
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

        it('should not call oauthIdTokenOutputPort.verify()', () => {
          expect(oauthIdTokenOutputPortMock.verify).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a valid role list', () => {
      let commandFixture: CreateUserWithOAuthIdentityCommand;

      beforeAll(() => {
        commandFixture = new CreateUserWithOAuthIdentityCommand(
          UserFixtures.any.id,
          UserFixtures.anyIdentityId,
          UserFixtures.anyIdToken,
          UserFixtures.withRolesAdminAndMember,
        );
      });

      describe('when called, and oauthIdTokenOutputPort.verify() resolves claims with a verified email', () => {
        let claimsFixture: OAuthIdTokenClaims;
        let result: unknown;

        beforeAll(async () => {
          claimsFixture = UserFixtures.anyIdTokenClaims;

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );
          userPersistenceOutputPortMock.createWithOAuthIdentity.mockResolvedValueOnce(
            undefined,
          );

          result =
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call oauthIdTokenOutputPort.verify()', () => {
          expect(
            oauthIdTokenOutputPortMock.verify,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture.idToken);
        });

        it('should call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith({
            email: UserFixtures.any.email,
            id: commandFixture.id,
            identity: {
              id: commandFixture.identityId,
              issuer: claimsFixture.issuer,
              subject: claimsFixture.subject,
            },
            roles: UserFixtures.withRolesAdminAndMember,
          });
        });

        it('should call userEventOutputPort.publishCreated()', () => {
          expect(
            userEventOutputPortMock.publishCreated,
          ).toHaveBeenCalledExactlyOnceWith([commandFixture.id]);
        });

        it('should call userEventOutputPort.publishCreated() after userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userEventOutputPortMock.publishCreated.mock.invocationCallOrder[0],
          ).toBeGreaterThan(
            userPersistenceOutputPortMock.createWithOAuthIdentity.mock
              .invocationCallOrder[0] as number,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.createWithOAuthIdentity() rejects with UserEmailAlreadyUsedError', () => {
        let emailAlreadyUsedErrorFixture: UserEmailAlreadyUsedError;
        let thrown: unknown;

        beforeAll(async () => {
          emailAlreadyUsedErrorFixture = new UserEmailAlreadyUsedError();

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.createWithOAuthIdentity.mockRejectedValueOnce(
            emailAlreadyUsedErrorFixture,
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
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

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.createWithOAuthIdentity.mockResolvedValueOnce(
            undefined,
          );
          userEventOutputPortMock.publishCreated.mockRejectedValueOnce(
            publishErrorFixture,
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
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

      describe('when called, and oauthIdTokenOutputPort.verify() resolves claims with emailVerified false', () => {
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.withEmailVerifiedFalseIdTokenClaims,
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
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

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });

      describe('when called, and oauthIdTokenOutputPort.verify() resolves claims without emailVerified', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const claimsFixture: OAuthIdTokenClaims = {
            email: UserFixtures.anyIdTokenClaims.email,
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          } as OAuthIdTokenClaims;

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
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

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });

      describe('when called, and oauthIdTokenOutputPort.verify() resolves claims with emailVerified the string "true"', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const claimsFixture: OAuthIdTokenClaims = {
            ...UserFixtures.anyIdTokenClaims,
            emailVerified: 'true',
          } as unknown as OAuthIdTokenClaims;

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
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

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });

      describe('when called, and oauthIdTokenOutputPort.verify() resolves claims with emailVerified the number 1', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const claimsFixture: OAuthIdTokenClaims = {
            ...UserFixtures.anyIdTokenClaims,
            emailVerified: 1,
          } as unknown as OAuthIdTokenClaims;

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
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

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });

      describe('when called, and oauthIdTokenOutputPort.verify() resolves claims without email', () => {
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.withEmailUndefinedIdTokenClaims,
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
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

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });

      describe('when called, and oauthIdTokenOutputPort.verify() resolves claims with an invalid email', () => {
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.withEmailInvalidIdTokenClaims,
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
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

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });

      describe('when called, and oauthIdTokenOutputPort.verify() rejects with OAuthProviderError', () => {
        let providerErrorFixture: OAuthProviderError;
        let thrown: unknown;

        beforeAll(async () => {
          providerErrorFixture = new OAuthProviderError('provider failed');

          oauthIdTokenOutputPortMock.verify.mockRejectedValueOnce(
            providerErrorFixture,
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the OAuthProviderError', () => {
          expect(thrown).toBe(providerErrorFixture);
        });

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userEventOutputPort.publishCreated()', () => {
          expect(userEventOutputPortMock.publishCreated).not.toHaveBeenCalled();
        });
      });

      describe('when called, and userPersistenceOutputPort.createWithOAuthIdentity() rejects', () => {
        let persistenceErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          persistenceErrorFixture = new Error('persistence rejected');

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.createWithOAuthIdentity.mockRejectedValueOnce(
            persistenceErrorFixture,
          );

          try {
            await createUserWithOAuthIdentityCommandHandler.handle(
              commandFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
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
  });
});
