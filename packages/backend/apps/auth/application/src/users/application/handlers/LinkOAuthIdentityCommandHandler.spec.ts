import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type UserWithCredentialVersion } from '../../domain/models/UserWithCredentialVersion.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { LinkOAuthIdentityCommand } from '../models/LinkOAuthIdentityCommand.js';
import { OAuthIdentityAlreadyUsedError } from '../models/OAuthIdentityAlreadyUsedError.js';
import { type OAuthIdTokenClaims } from '../models/OAuthIdTokenClaims.js';
import { OAuthIssuerAlreadyLinkedError } from '../models/OAuthIssuerAlreadyLinkedError.js';
import { OAuthProviderError } from '../models/OAuthProviderError.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { type OAuthIdTokenOutputPort } from '../ports/OAuthIdTokenOutputPort.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { LinkOAuthIdentityCommandHandler } from './LinkOAuthIdentityCommandHandler.js';

describe(LinkOAuthIdentityCommandHandler, () => {
  let linkOAuthIdentityCommandHandler: LinkOAuthIdentityCommandHandler;
  let oauthIdTokenOutputPortMock: Mocked<OAuthIdTokenOutputPort>;
  let userPersistenceOutputPortMock: Mocked<UserPersistenceOutputPort>;

  beforeAll(() => {
    oauthIdTokenOutputPortMock = {
      verify: vitest.fn(),
    };
    userPersistenceOutputPortMock = {
      createWithOAuthIdentity: vitest.fn(),
      createWithPassword: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      linkOAuthIdentity: vitest.fn(),
      replaceEmailVerificationToken: vitest.fn(),
      replacePasswordResetToken: vitest.fn(),
      resetPassword: vitest.fn(),
      setPassword: vitest.fn(),
      takeOverWithOAuthIdentity: vitest.fn(),
      verifyEmail: vitest.fn(),
    };

    linkOAuthIdentityCommandHandler = new LinkOAuthIdentityCommandHandler(
      oauthIdTokenOutputPortMock,
      userPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a command with a user id without hyphens', () => {
      describe('when called', () => {
        let commandFixture: LinkOAuthIdentityCommand;
        let thrown: unknown;

        beforeAll(async () => {
          commandFixture = new LinkOAuthIdentityCommand(
            UserFixtures.withIdWithoutHyphens,
            UserFixtures.anyIdentityId,
            UserFixtures.anyIdToken,
          );

          try {
            await linkOAuthIdentityCommandHandler.handle(commandFixture);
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

        it('should not call oauthIdTokenOutputPort.verify()', () => {
          expect(oauthIdTokenOutputPortMock.verify).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a command with an uppercase user id', () => {
      let commandFixture: LinkOAuthIdentityCommand;

      beforeAll(() => {
        commandFixture = new LinkOAuthIdentityCommand(
          UserFixtures.withIdUppercase,
          UserFixtures.anyIdentityId,
          UserFixtures.anyIdToken,
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockResolvedValueOnce(
            undefined,
          );

          result = await linkOAuthIdentityCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.linkOAuthIdentity() with the lowercase user id', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.any.id, {
            id: UserFixtures.anyIdentityId,
            issuer: UserFixtures.anyIdTokenClaims.issuer,
            subject: UserFixtures.anyIdTokenClaims.subject,
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIdentityAlreadyUsedError, and userPersistenceOutputPort.findOne() resolves the same user', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            new OAuthIdentityAlreadyUsedError(),
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            UserFixtures.any,
          );

          result = await linkOAuthIdentityCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a command', () => {
      let commandFixture: LinkOAuthIdentityCommand;

      beforeAll(() => {
        commandFixture = new LinkOAuthIdentityCommand(
          UserFixtures.any.id,
          UserFixtures.anyIdentityId,
          UserFixtures.anyIdToken,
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
          userPersistenceOutputPortMock.linkOAuthIdentity.mockResolvedValueOnce(
            undefined,
          );

          result = await linkOAuthIdentityCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call oauthIdTokenOutputPort.verify()', () => {
          expect(
            oauthIdTokenOutputPortMock.verify,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture.idToken);
        });

        it('should call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture.userId, {
            id: commandFixture.identityId,
            issuer: claimsFixture.issuer,
            subject: claimsFixture.subject,
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and oauthIdTokenOutputPort.verify() resolves claims with emailVerified false', () => {
        let claimsFixture: OAuthIdTokenClaims;
        let result: unknown;

        beforeAll(async () => {
          claimsFixture = UserFixtures.withEmailVerifiedFalseIdTokenClaims;

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockResolvedValueOnce(
            undefined,
          );

          result = await linkOAuthIdentityCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture.userId, {
            id: commandFixture.identityId,
            issuer: claimsFixture.issuer,
            subject: claimsFixture.subject,
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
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
            await linkOAuthIdentityCommandHandler.handle(commandFixture);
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

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIdentityAlreadyUsedError, and userPersistenceOutputPort.findOne() resolves the same user', () => {
        let claimsFixture: OAuthIdTokenClaims;
        let linkErrorFixture: OAuthIdentityAlreadyUsedError;
        let userFixture: UserWithCredentialVersion;
        let result: unknown;

        beforeAll(async () => {
          claimsFixture = UserFixtures.anyIdTokenClaims;
          linkErrorFixture = new OAuthIdentityAlreadyUsedError();
          userFixture = UserFixtures.withOAuthIdentity;

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            linkErrorFixture,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            userFixture,
          );

          result = await linkOAuthIdentityCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne()', () => {
          expect(
            userPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                oauthIdentity: {
                  issuer: claimsFixture.issuer,
                  subject: claimsFixture.subject,
                },
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIdentityAlreadyUsedError, and userPersistenceOutputPort.findOne() resolves another user', () => {
        let claimsFixture: OAuthIdTokenClaims;
        let linkErrorFixture: OAuthIdentityAlreadyUsedError;
        let userFixture: UserWithCredentialVersion;
        let thrown: unknown;

        beforeAll(async () => {
          claimsFixture = UserFixtures.anyIdTokenClaims;
          linkErrorFixture = new OAuthIdentityAlreadyUsedError();
          userFixture = {
            ...UserFixtures.withOAuthIdentity,
            id: '20000000-0000-4000-8000-000000000002',
          };

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            linkErrorFixture,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            userFixture,
          );

          try {
            await linkOAuthIdentityCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne()', () => {
          expect(
            userPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                oauthIdentity: {
                  issuer: claimsFixture.issuer,
                  subject: claimsFixture.subject,
                },
              },
            }),
          );
        });

        it('should reject with the OAuthIdentityAlreadyUsedError', () => {
          expect(thrown).toBe(linkErrorFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIdentityAlreadyUsedError, and userPersistenceOutputPort.findOne() resolves null', () => {
        let claimsFixture: OAuthIdTokenClaims;
        let linkErrorFixture: OAuthIdentityAlreadyUsedError;
        let thrown: unknown;

        beforeAll(async () => {
          claimsFixture = UserFixtures.anyIdTokenClaims;
          linkErrorFixture = new OAuthIdentityAlreadyUsedError();

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            linkErrorFixture,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);

          try {
            await linkOAuthIdentityCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne()', () => {
          expect(
            userPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                oauthIdentity: {
                  issuer: claimsFixture.issuer,
                  subject: claimsFixture.subject,
                },
              },
            }),
          );
        });

        it('should reject with the OAuthIdentityAlreadyUsedError', () => {
          expect(thrown).toBe(linkErrorFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIssuerAlreadyLinkedError, and userPersistenceOutputPort.findOne() resolves the same user', () => {
        let claimsFixture: OAuthIdTokenClaims;
        let linkErrorFixture: OAuthIssuerAlreadyLinkedError;
        let userFixture: UserWithCredentialVersion;
        let result: unknown;

        beforeAll(async () => {
          claimsFixture = UserFixtures.anyIdTokenClaims;
          linkErrorFixture = new OAuthIssuerAlreadyLinkedError();
          userFixture = UserFixtures.withOAuthIdentity;

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            linkErrorFixture,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            userFixture,
          );

          result = await linkOAuthIdentityCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne()', () => {
          expect(
            userPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                oauthIdentity: {
                  issuer: claimsFixture.issuer,
                  subject: claimsFixture.subject,
                },
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIssuerAlreadyLinkedError, and userPersistenceOutputPort.findOne() resolves another user', () => {
        let claimsFixture: OAuthIdTokenClaims;
        let linkErrorFixture: OAuthIssuerAlreadyLinkedError;
        let userFixture: UserWithCredentialVersion;
        let thrown: unknown;

        beforeAll(async () => {
          claimsFixture = UserFixtures.anyIdTokenClaims;
          linkErrorFixture = new OAuthIssuerAlreadyLinkedError();
          userFixture = {
            ...UserFixtures.withOAuthIdentity,
            id: '20000000-0000-4000-8000-000000000002',
          };

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            linkErrorFixture,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            userFixture,
          );

          try {
            await linkOAuthIdentityCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne()', () => {
          expect(
            userPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                oauthIdentity: {
                  issuer: claimsFixture.issuer,
                  subject: claimsFixture.subject,
                },
              },
            }),
          );
        });

        it('should reject with the OAuthIssuerAlreadyLinkedError', () => {
          expect(thrown).toBe(linkErrorFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIssuerAlreadyLinkedError, and userPersistenceOutputPort.findOne() resolves null', () => {
        let claimsFixture: OAuthIdTokenClaims;
        let linkErrorFixture: OAuthIssuerAlreadyLinkedError;
        let thrown: unknown;

        beforeAll(async () => {
          claimsFixture = UserFixtures.anyIdTokenClaims;
          linkErrorFixture = new OAuthIssuerAlreadyLinkedError();

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            linkErrorFixture,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);

          try {
            await linkOAuthIdentityCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne()', () => {
          expect(
            userPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                oauthIdentity: {
                  issuer: claimsFixture.issuer,
                  subject: claimsFixture.subject,
                },
              },
            }),
          );
        });

        it('should reject with the OAuthIssuerAlreadyLinkedError', () => {
          expect(thrown).toBe(linkErrorFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with UserNotFoundError', () => {
        let linkErrorFixture: UserNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          linkErrorFixture = new UserNotFoundError();

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            linkErrorFixture,
          );

          try {
            await linkOAuthIdentityCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the UserNotFoundError', () => {
          expect(thrown).toBe(linkErrorFixture);
        });

        it('should not call userPersistenceOutputPort.findOne()', () => {
          expect(userPersistenceOutputPortMock.findOne).not.toHaveBeenCalled();
        });
      });
    });
  });
});
