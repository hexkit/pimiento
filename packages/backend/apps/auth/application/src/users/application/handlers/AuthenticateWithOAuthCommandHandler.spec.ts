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
import { AuthenticateWithOAuthCommand } from '../models/AuthenticateWithOAuthCommand.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { EmailNotVerifiedError } from '../models/EmailNotVerifiedError.js';
import { OAuthIdentityAlreadyUsedError } from '../models/OAuthIdentityAlreadyUsedError.js';
import { type OAuthIdTokenClaims } from '../models/OAuthIdTokenClaims.js';
import { OAuthIssuerAlreadyLinkedError } from '../models/OAuthIssuerAlreadyLinkedError.js';
import { OAuthProviderError } from '../models/OAuthProviderError.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { type OAuthIdTokenOutputPort } from '../ports/OAuthIdTokenOutputPort.js';
import { type UserPersistenceOutputPort } from '../ports/UserPersistenceOutputPort.js';
import { AuthenticateWithOAuthCommandHandler } from './AuthenticateWithOAuthCommandHandler.js';

const ANOTHER_ISSUER_FIXTURE: string = 'https://login.example.org';

describe(AuthenticateWithOAuthCommandHandler, () => {
  let authenticateWithOAuthCommandHandler: AuthenticateWithOAuthCommandHandler;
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

    authenticateWithOAuthCommandHandler =
      new AuthenticateWithOAuthCommandHandler(
        oauthIdTokenOutputPortMock,
        userPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having a command', () => {
      let commandFixture: AuthenticateWithOAuthCommand;

      beforeAll(() => {
        commandFixture = new AuthenticateWithOAuthCommand(
          UserFixtures.anyIdentityId,
          UserFixtures.anyIdToken,
        );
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
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call oauthIdTokenOutputPort.verify()', () => {
          expect(
            oauthIdTokenOutputPortMock.verify,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture.idToken);
        });

        it('should reject with the OAuthProviderError', () => {
          expect(thrown).toBe(providerErrorFixture);
        });

        it('should not call userPersistenceOutputPort.findOne()', () => {
          expect(userPersistenceOutputPortMock.findOne).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the find by OAuth identity resolves a user', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            UserFixtures.withOAuthIdentity,
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne() with the pair', () => {
          expect(
            userPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                oauthIdentity: {
                  issuer: UserFixtures.anyIssuer,
                  subject: UserFixtures.anySubject,
                },
              },
            }),
          );
        });

        it('should not find a user by email', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            1,
          );
        });

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the verified lowercase email belongs to a user with no identity at that issuer', () => {
        let claimsFixture: OAuthIdTokenClaims;
        let userFixture: UserWithCredentialVersion;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;
          claimsFixture = {
            ...UserFixtures.anyIdTokenClaims,
            email: userFixture.email,
          };

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            claimsFixture,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            userFixture,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockResolvedValueOnce(
            undefined,
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne() with the email', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenNthCalledWith(
            2,
            new UserFindQuery({ filters: { email: userFixture.email } }),
          );
        });

        it('should call userPersistenceOutputPort.linkOAuthIdentity() with the command identityId', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(userFixture.id, {
            id: commandFixture.identityId,
            issuer: claimsFixture.issuer,
            subject: claimsFixture.subject,
          });
        });

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.createWithPassword()', () => {
          expect(
            userPersistenceOutputPortMock.createWithPassword,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the verified email in another case belongs to a user', () => {
        let userFixture: UserWithCredentialVersion;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            userFixture,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockResolvedValueOnce(
            undefined,
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne() with the lowercase email', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenNthCalledWith(
            2,
            new UserFindQuery({ filters: { email: userFixture.email } }),
          );
        });

        it('should call userPersistenceOutputPort.linkOAuthIdentity() for the lowercase user', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(userFixture.id, {
            id: commandFixture.identityId,
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the verified email belongs to a user with an identity at another issuer', () => {
        let userFixture: UserWithCredentialVersion;
        let result: unknown;

        beforeAll(async () => {
          userFixture = {
            ...UserFixtures.any,
            oauthIdentities: [
              {
                ...UserFixtures.anyOAuthIdentity,
                issuer: ANOTHER_ISSUER_FIXTURE,
              },
            ],
          };

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            userFixture,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockResolvedValueOnce(
            undefined,
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(userFixture.id, {
            id: commandFixture.identityId,
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          });
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the claims have emailVerified false', () => {
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.withEmailVerifiedFalseIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);

          try {
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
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

        it('should not find a user by email', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            1,
          );
        });

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the claims have no email', () => {
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.withEmailUndefinedIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);

          try {
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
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

        it('should not find a user by email', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            1,
          );
        });

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the claims have no email, and the find by OAuth identity resolves a user', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.withEmailUndefinedIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            UserFixtures.withOAuthIdentity,
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne() with the pair', () => {
          expect(
            userPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                oauthIdentity: {
                  issuer: UserFixtures.anyIssuer,
                  subject: UserFixtures.anySubject,
                },
              },
            }),
          );
        });

        it('should not find a user by email', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            1,
          );
        });

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the claims have an invalid email', () => {
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.withEmailInvalidIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);

          try {
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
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

        it('should not find a user by email', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            1,
          );
        });

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the find by OAuth identity resolves an unverified user with the verified claim email', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce({
            ...UserFixtures.withOAuthIdentity,
            emailVerified: false,
          });
          userPersistenceOutputPortMock.takeOverWithOAuthIdentity.mockResolvedValueOnce(
            true,
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.takeOverWithOAuthIdentity() with the command identity', () => {
          expect(
            userPersistenceOutputPortMock.takeOverWithOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.withOAuthIdentity.id, {
            id: UserFixtures.anyIdentityId,
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          });
        });

        it('should not find a user by email', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            1,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, OAuthIdTokenClaims]>([
        [
          'an unverified claim email',
          {
            ...UserFixtures.anyIdTokenClaims,
            emailVerified: false,
          },
        ],
        [
          'another verified claim email',
          {
            ...UserFixtures.anyIdTokenClaims,
            email: 'ana@example.com',
          },
        ],
        [
          'no claim email',
          {
            ...UserFixtures.anyIdTokenClaims,
            email: undefined,
          },
        ],
      ])(
        'when called, and the find by OAuth identity resolves an unverified user, and the claims have %s',
        (_: string, claimsFixture: OAuthIdTokenClaims) => {
          let thrown: unknown;

          beforeAll(async () => {
            oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
              claimsFixture,
            );
            userPersistenceOutputPortMock.findOne.mockResolvedValueOnce({
              ...UserFixtures.withOAuthIdentity,
              emailVerified: false,
            });

            try {
              await authenticateWithOAuthCommandHandler.handle(commandFixture);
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

          it('should not call userPersistenceOutputPort.takeOverWithOAuthIdentity()', () => {
            expect(
              userPersistenceOutputPortMock.takeOverWithOAuthIdentity,
            ).not.toHaveBeenCalled();
          });
        },
      );

      describe('when called, and the verified email belongs to an unverified user', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            UserFixtures.withEmailVerifiedFalse,
          );
          userPersistenceOutputPortMock.takeOverWithOAuthIdentity.mockResolvedValueOnce(
            true,
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.takeOverWithOAuthIdentity() with the command identity', () => {
          expect(
            userPersistenceOutputPortMock.takeOverWithOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.withEmailVerifiedFalse.id,
            {
              id: UserFixtures.anyIdentityId,
              issuer: UserFixtures.anyIssuer,
              subject: UserFixtures.anySubject,
            },
          );
        });

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the verified email belongs to an unverified user, and a concurrent verification wins', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            UserFixtures.withEmailVerifiedFalse,
          );
          userPersistenceOutputPortMock.takeOverWithOAuthIdentity.mockResolvedValueOnce(
            false,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockResolvedValueOnce(
            undefined,
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.linkOAuthIdentity() with the command identity', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.withEmailVerifiedFalse.id,
            {
              id: UserFixtures.anyIdentityId,
              issuer: UserFixtures.anyIssuer,
              subject: UserFixtures.anySubject,
            },
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.takeOverWithOAuthIdentity() rejects with OAuthIdentityAlreadyUsedError, and the re-read finds a verified user', () => {
        let result: unknown;
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(UserFixtures.withEmailVerifiedFalse)
            .mockResolvedValueOnce(UserFixtures.withOAuthIdentity);
          userPersistenceOutputPortMock.takeOverWithOAuthIdentity.mockRejectedValueOnce(
            new OAuthIdentityAlreadyUsedError(),
          );

          try {
            result =
              await authenticateWithOAuthCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return undefined', () => {
          expect({ result, thrown }).toStrictEqual({
            result: undefined,
            thrown: undefined,
          });
        });
      });

      describe('when called, and userPersistenceOutputPort.takeOverWithOAuthIdentity() rejects with OAuthIdentityAlreadyUsedError, and the re-read finds an unverified user', () => {
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(UserFixtures.withEmailVerifiedFalse)
            .mockResolvedValueOnce({
              ...UserFixtures.withOAuthIdentity,
              emailVerified: false,
            });
          userPersistenceOutputPortMock.takeOverWithOAuthIdentity.mockRejectedValueOnce(
            new OAuthIdentityAlreadyUsedError(),
          );

          try {
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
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

      describe('when called, and the verified email belongs to an unverified user with another subject at that issuer', () => {
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce({
            ...UserFixtures.withOAuthIdentityOfAnotherSubject,
            emailVerified: false,
          });

          try {
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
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

        it('should not call userPersistenceOutputPort.takeOverWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.takeOverWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the find by email resolves null', () => {
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);

          try {
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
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

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the user has another subject at that issuer', () => {
        let thrown: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            UserFixtures.withOAuthIdentityOfAnotherSubject,
          );

          try {
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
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

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the user found by email already has the same subject at that issuer', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            UserFixtures.withOAuthIdentity,
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne() with the email', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenNthCalledWith(
            2,
            new UserFindQuery({ filters: { email: UserFixtures.any.email } }),
          );
        });

        it('should not call userPersistenceOutputPort.linkOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.linkOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIdentityAlreadyUsedError, and the re-read finds the pair', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(UserFixtures.any)
            .mockResolvedValueOnce(UserFixtures.withOAuthIdentity);
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            new OAuthIdentityAlreadyUsedError(),
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne() with the pair, the email, and the pair again', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            3,
          );
        });

        it('should re-read the pair with userPersistenceOutputPort.findOne()', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenNthCalledWith(
            3,
            new UserFindQuery({
              filters: {
                oauthIdentity: {
                  issuer: UserFixtures.anyIssuer,
                  subject: UserFixtures.anySubject,
                },
              },
            }),
          );
        });

        it('should not call userPersistenceOutputPort.createWithOAuthIdentity()', () => {
          expect(
            userPersistenceOutputPortMock.createWithOAuthIdentity,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIdentityAlreadyUsedError, and the re-read does not find the pair', () => {
        let linkErrorFixture: OAuthIdentityAlreadyUsedError;
        let thrown: unknown;

        beforeAll(async () => {
          linkErrorFixture = new OAuthIdentityAlreadyUsedError();

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(UserFixtures.any)
            .mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            linkErrorFixture,
          );

          try {
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne() with the pair, the email, and the pair again', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            3,
          );
        });

        it('should throw AuthenticationFailedError', () => {
          expect(thrown).toBeInstanceOf(AuthenticationFailedError);
        });

        it('should keep the link error as the cause', () => {
          expect((thrown as Error).cause).toBe(linkErrorFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIssuerAlreadyLinkedError, and the re-read finds the pair', () => {
        let result: unknown;

        beforeAll(async () => {
          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(UserFixtures.any)
            .mockResolvedValueOnce(UserFixtures.withOAuthIdentity);
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            new OAuthIssuerAlreadyLinkedError(),
          );

          result =
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne() with the pair, the email, and the pair again', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            3,
          );
        });

        it('should re-read the pair with userPersistenceOutputPort.findOne()', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenNthCalledWith(
            3,
            new UserFindQuery({
              filters: {
                oauthIdentity: {
                  issuer: UserFixtures.anyIssuer,
                  subject: UserFixtures.anySubject,
                },
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with OAuthIssuerAlreadyLinkedError, and the re-read does not find the pair', () => {
        let linkErrorFixture: OAuthIssuerAlreadyLinkedError;
        let thrown: unknown;

        beforeAll(async () => {
          linkErrorFixture = new OAuthIssuerAlreadyLinkedError();

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(UserFixtures.any)
            .mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            linkErrorFixture,
          );

          try {
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne() with the pair, the email, and the pair again', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            3,
          );
        });

        it('should throw AuthenticationFailedError', () => {
          expect(thrown).toBeInstanceOf(AuthenticationFailedError);
        });

        it('should keep the link error as the cause', () => {
          expect((thrown as Error).cause).toBe(linkErrorFixture);
        });
      });

      describe('when called, and userPersistenceOutputPort.linkOAuthIdentity() rejects with another error', () => {
        let linkErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          linkErrorFixture = new Error('link rejected');

          oauthIdTokenOutputPortMock.verify.mockResolvedValueOnce(
            UserFixtures.anyIdTokenClaims,
          );
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          userPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            UserFixtures.any,
          );
          userPersistenceOutputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            linkErrorFixture,
          );

          try {
            await authenticateWithOAuthCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userPersistenceOutputPort.findOne() with the pair and the email only', () => {
          expect(userPersistenceOutputPortMock.findOne).toHaveBeenCalledTimes(
            2,
          );
        });

        it('should reject with the link error', () => {
          expect(thrown).toBe(linkErrorFixture);
        });
      });
    });
  });
});
