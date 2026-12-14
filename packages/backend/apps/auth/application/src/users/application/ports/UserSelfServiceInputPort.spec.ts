import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';

import { SelfServiceAttemptAction } from '../../domain/models/SelfServiceAttemptAction.js';
import { type User } from '../../domain/models/User.js';
import { UserRole } from '../../domain/models/UserRole.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { AuthenticateWithOAuthCommand } from '../models/AuthenticateWithOAuthCommand.js';
import { AuthenticateWithPasswordQuery } from '../models/AuthenticateWithPasswordQuery.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { ConsumeOAuthNonceCommand } from '../models/ConsumeOAuthNonceCommand.js';
import { ConsumeSelfServiceAttemptCommand } from '../models/ConsumeSelfServiceAttemptCommand.js';
import { CreateUserWithOAuthIdentityCommand } from '../models/CreateUserWithOAuthIdentityCommand.js';
import { CreateUserWithPasswordCommand } from '../models/CreateUserWithPasswordCommand.js';
import { OAuthIdentityAlreadyUsedError } from '../models/OAuthIdentityAlreadyUsedError.js';
import { OAuthProviderError } from '../models/OAuthProviderError.js';
import { type SelfServiceIdTokenCredentials } from '../models/SelfServiceIdTokenCredentials.js';
import { type SelfServicePasswordCredentials } from '../models/SelfServicePasswordCredentials.js';
import { TooManyAttemptsError } from '../models/TooManyAttemptsError.js';
import { UserEmailAlreadyUsedError } from '../models/UserEmailAlreadyUsedError.js';
import { UserFindByOAuthIdentityQuery } from '../models/UserFindByOAuthIdentityQuery.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { type IdTokenClaimsReader } from '../services/IdTokenClaimsReader.js';
import { type UuidV4Generator } from '../services/UuidV4Generator.js';
import { UserSelfServiceInputPort } from './UserSelfServiceInputPort.js';

const CLIENT_ADDRESS: string = '203.0.113.7';

function buildIdTokenCredentials(): SelfServiceIdTokenCredentials {
  return {
    clientAddress: CLIENT_ADDRESS,
    idToken: UserFixtures.anyIdToken,
    nonce: UserFixtures.anyNonce,
  };
}

function buildPasswordCredentials(): SelfServicePasswordCredentials {
  return {
    clientAddress: CLIENT_ADDRESS,
    email: UserFixtures.any.email,
    password: UserFixtures.anyPassword,
  };
}

async function catchError(run: () => Promise<unknown>): Promise<unknown> {
  try {
    await run();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(UserSelfServiceInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let idTokenClaimsReaderMock: Mocked<
    Pick<IdTokenClaimsReader, 'readIssuerAndSubject'>
  >;
  let queryBusMock: Mocked<QueryBus>;
  let userSelfServiceInputPort: UserSelfServiceInputPort;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };
    idTokenClaimsReaderMock = {
      readIssuerAndSubject: vitest.fn(),
    };
    queryBusMock = {
      send: vitest.fn() as Mocked<QueryBus>['send'],
    };
    uuidV4GeneratorMock = {
      generate: vitest.fn(),
    };

    userSelfServiceInputPort = new UserSelfServiceInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
      idTokenClaimsReaderMock as unknown as IdTokenClaimsReader,
    );
  });

  describe('.signUpWithPassword', () => {
    describe('having password credentials', () => {
      let credentialsFixture: SelfServicePasswordCredentials;

      beforeAll(() => {
        credentialsFixture = buildPasswordCredentials();
      });

      describe('when called, and the follow-up find resolves a user', () => {
        let userFixture: User;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;

          uuidV4GeneratorMock.generate.mockReturnValueOnce(userFixture.id);
          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce(userFixture);

          result =
            await userSelfServiceInputPort.signUpWithPassword(
              credentialsFixture,
            );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should count the sign-up, then create a member', () => {
          expect(commandBusMock.send.mock.calls).toStrictEqual([
            [
              new ConsumeSelfServiceAttemptCommand(
                SelfServiceAttemptAction.signUpByClientAddress,
                CLIENT_ADDRESS,
              ),
            ],
            [
              new CreateUserWithPasswordCommand(
                userFixture.id,
                credentialsFixture.email,
                credentialsFixture.password,
                [UserRole.member],
              ),
            ],
          ]);
        });

        it('should send a UserFindQuery for the generated id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              id: userFixture.id,
            }),
          );
        });

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe('when called, and the attempt is over the limit', () => {
        let attemptErrorFixture: TooManyAttemptsError;
        let thrown: unknown;

        beforeAll(async () => {
          attemptErrorFixture = new TooManyAttemptsError(60);

          commandBusMock.send.mockRejectedValueOnce(attemptErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signUpWithPassword(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the attempt error', () => {
          expect(thrown).toBe(attemptErrorFixture);
        });

        it('should send no other command', () => {
          expect(commandBusMock.send).toHaveBeenCalledTimes(1);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the create command rejects', () => {
        let createErrorFixture: UserEmailAlreadyUsedError;
        let thrown: unknown;

        beforeAll(async () => {
          createErrorFixture = new UserEmailAlreadyUsedError();

          uuidV4GeneratorMock.generate.mockReturnValueOnce(UserFixtures.any.id);
          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(createErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signUpWithPassword(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the create error', () => {
          expect(thrown).toBe(createErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the follow-up find resolves null', () => {
        let thrown: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce(UserFixtures.any.id);
          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce(null);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signUpWithPassword(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should throw UserNotFoundError', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
        });
      });
    });
  });

  describe('.signUpWithOAuthIdentity', () => {
    describe('having ID token credentials', () => {
      let credentialsFixture: SelfServiceIdTokenCredentials;

      beforeAll(() => {
        credentialsFixture = buildIdTokenCredentials();
      });

      describe('when called, and the follow-up find resolves a user', () => {
        let userFixture: User;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(userFixture.id)
            .mockReturnValueOnce(UserFixtures.anyIdentityId);
          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce(userFixture);

          result =
            await userSelfServiceInputPort.signUpWithOAuthIdentity(
              credentialsFixture,
            );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should count the sign-up, consume the nonce, then create a member', () => {
          expect(commandBusMock.send.mock.calls).toStrictEqual([
            [
              new ConsumeSelfServiceAttemptCommand(
                SelfServiceAttemptAction.signUpByClientAddress,
                CLIENT_ADDRESS,
              ),
            ],
            [
              new ConsumeOAuthNonceCommand(
                credentialsFixture.idToken,
                credentialsFixture.nonce,
              ),
            ],
            [
              new CreateUserWithOAuthIdentityCommand(
                userFixture.id,
                UserFixtures.anyIdentityId,
                credentialsFixture.idToken,
                [UserRole.member],
              ),
            ],
          ]);
        });

        it('should send a UserFindQuery for the generated user id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              id: userFixture.id,
            }),
          );
        });

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe('when called, and the attempt is over the limit', () => {
        let attemptErrorFixture: TooManyAttemptsError;
        let thrown: unknown;

        beforeAll(async () => {
          attemptErrorFixture = new TooManyAttemptsError(60);

          commandBusMock.send.mockRejectedValueOnce(attemptErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signUpWithOAuthIdentity(
              credentialsFixture,
            ),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the attempt error', () => {
          expect(thrown).toBe(attemptErrorFixture);
        });

        it('should not consume the nonce', () => {
          expect(commandBusMock.send).toHaveBeenCalledTimes(1);
        });
      });

      describe('when called, and the nonce command rejects', () => {
        let nonceErrorFixture: OAuthProviderError;
        let thrown: unknown;

        beforeAll(async () => {
          nonceErrorFixture = new OAuthProviderError('nonce used');

          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(nonceErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signUpWithOAuthIdentity(
              credentialsFixture,
            ),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the nonce error', () => {
          expect(thrown).toBe(nonceErrorFixture);
        });

        it('should not send the create command', () => {
          expect(commandBusMock.send).toHaveBeenCalledTimes(2);
        });
      });

      describe('when called, and the create command rejects', () => {
        let createErrorFixture: OAuthIdentityAlreadyUsedError;
        let thrown: unknown;

        beforeAll(async () => {
          createErrorFixture = new OAuthIdentityAlreadyUsedError();

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(UserFixtures.withOAuthIdentity.id)
            .mockReturnValueOnce(UserFixtures.anyIdentityId);
          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(createErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signUpWithOAuthIdentity(
              credentialsFixture,
            ),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the create error', () => {
          expect(thrown).toBe(createErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the follow-up find resolves null', () => {
        let thrown: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(UserFixtures.withOAuthIdentity.id)
            .mockReturnValueOnce(UserFixtures.anyIdentityId);
          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce(null);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signUpWithOAuthIdentity(
              credentialsFixture,
            ),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should throw UserNotFoundError', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
        });
      });
    });
  });

  describe('.authenticateWithPassword', () => {
    describe('having password credentials', () => {
      let credentialsFixture: SelfServicePasswordCredentials;

      beforeAll(() => {
        credentialsFixture = buildPasswordCredentials();
      });

      describe('when called', () => {
        let userFixture: User;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;

          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce(userFixture);

          result =
            await userSelfServiceInputPort.authenticateWithPassword(
              credentialsFixture,
            );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should count the address and the email', () => {
          expect(commandBusMock.send.mock.calls).toStrictEqual([
            [
              new ConsumeSelfServiceAttemptCommand(
                SelfServiceAttemptAction.signInByClientAddress,
                CLIENT_ADDRESS,
              ),
            ],
            [
              new ConsumeSelfServiceAttemptCommand(
                SelfServiceAttemptAction.passwordSignInByEmail,
                credentialsFixture.email,
              ),
            ],
          ]);
        });

        it('should send an AuthenticateWithPasswordQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new AuthenticateWithPasswordQuery(
              credentialsFixture.email,
              credentialsFixture.password,
            ),
          );
        });

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe('when called, and the client address attempt is over the limit', () => {
        let attemptErrorFixture: TooManyAttemptsError;
        let thrown: unknown;

        beforeAll(async () => {
          attemptErrorFixture = new TooManyAttemptsError(60);

          commandBusMock.send.mockRejectedValueOnce(attemptErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.authenticateWithPassword(
              credentialsFixture,
            ),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the attempt error', () => {
          expect(thrown).toBe(attemptErrorFixture);
        });

        it('should not count the email', () => {
          expect(commandBusMock.send).toHaveBeenCalledTimes(1);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the email attempt is over the limit', () => {
        let attemptErrorFixture: TooManyAttemptsError;
        let thrown: unknown;

        beforeAll(async () => {
          attemptErrorFixture = new TooManyAttemptsError(60);

          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(attemptErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.authenticateWithPassword(
              credentialsFixture,
            ),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the attempt error', () => {
          expect(thrown).toBe(attemptErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the authentication query rejects', () => {
        let authenticationErrorFixture: AuthenticationFailedError;
        let thrown: unknown;

        beforeAll(async () => {
          authenticationErrorFixture = new AuthenticationFailedError();

          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockRejectedValueOnce(authenticationErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.authenticateWithPassword(
              credentialsFixture,
            ),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the authentication error', () => {
          expect(thrown).toBe(authenticationErrorFixture);
        });
      });
    });
  });

  describe('.authenticateWithOAuth', () => {
    describe('having ID token credentials', () => {
      let credentialsFixture: SelfServiceIdTokenCredentials;

      beforeAll(() => {
        credentialsFixture = buildIdTokenCredentials();
      });

      describe('when called, and the find by identity resolves a user', () => {
        let userFixture: User;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send.mockResolvedValue(undefined);
          idTokenClaimsReaderMock.readIssuerAndSubject.mockReturnValueOnce({
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          });
          queryBusMock.send.mockResolvedValueOnce(userFixture);

          result =
            await userSelfServiceInputPort.authenticateWithOAuth(
              credentialsFixture,
            );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should count the sign-in, consume the nonce, then authenticate', () => {
          expect(commandBusMock.send.mock.calls).toStrictEqual([
            [
              new ConsumeSelfServiceAttemptCommand(
                SelfServiceAttemptAction.signInByClientAddress,
                CLIENT_ADDRESS,
              ),
            ],
            [
              new ConsumeOAuthNonceCommand(
                credentialsFixture.idToken,
                credentialsFixture.nonce,
              ),
            ],
            [
              new AuthenticateWithOAuthCommand(
                UserFixtures.anyIdentityId,
                credentialsFixture.idToken,
              ),
            ],
          ]);
        });

        it('should send a UserFindByOAuthIdentityQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UserFindByOAuthIdentityQuery(
              UserFixtures.anyIssuer,
              UserFixtures.anySubject,
            ),
          );
        });

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe('when called, and the find by identity resolves null', () => {
        let thrown: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send.mockResolvedValue(undefined);
          idTokenClaimsReaderMock.readIssuerAndSubject.mockReturnValueOnce({
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          });
          queryBusMock.send.mockResolvedValueOnce(null);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.authenticateWithOAuth(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should throw AuthenticationFailedError', () => {
          expect(thrown).toBeInstanceOf(AuthenticationFailedError);
        });
      });

      describe('when called, and the nonce command rejects', () => {
        let nonceErrorFixture: OAuthProviderError;
        let thrown: unknown;

        beforeAll(async () => {
          nonceErrorFixture = new OAuthProviderError('nonce used');

          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(nonceErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.authenticateWithOAuth(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the nonce error', () => {
          expect(thrown).toBe(nonceErrorFixture);
        });

        it('should not authenticate', () => {
          expect(commandBusMock.send).toHaveBeenCalledTimes(2);
        });

        it('should not read the claims', () => {
          expect(
            idTokenClaimsReaderMock.readIssuerAndSubject,
          ).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the client address attempt is over the limit', () => {
        let attemptErrorFixture: TooManyAttemptsError;
        let thrown: unknown;

        beforeAll(async () => {
          attemptErrorFixture = new TooManyAttemptsError(60);

          commandBusMock.send.mockRejectedValueOnce(attemptErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.authenticateWithOAuth(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the attempt error', () => {
          expect(thrown).toBe(attemptErrorFixture);
        });

        it('should not consume the nonce', () => {
          expect(commandBusMock.send).toHaveBeenCalledTimes(1);
        });

        it('should not read the claims', () => {
          expect(
            idTokenClaimsReaderMock.readIssuerAndSubject,
          ).not.toHaveBeenCalled();
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });

      describe('when called, and the authenticate command rejects', () => {
        let authenticationErrorFixture: OAuthProviderError;
        let thrown: unknown;

        beforeAll(async () => {
          authenticationErrorFixture = new OAuthProviderError(
            'ID token is invalid',
          );

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(authenticationErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.authenticateWithOAuth(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the authenticate error', () => {
          expect(thrown).toBe(authenticationErrorFixture);
        });

        it('should not read the claims', () => {
          expect(
            idTokenClaimsReaderMock.readIssuerAndSubject,
          ).not.toHaveBeenCalled();
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });
  });
});
