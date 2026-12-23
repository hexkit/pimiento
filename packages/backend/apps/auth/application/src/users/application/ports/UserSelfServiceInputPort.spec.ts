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
import {
  MailInvalidError,
  MailRejectedError,
  MailServerUnavailableError,
} from '@pimiento/backend-mail';

import { AccessTokenFixtures } from '../../../accessTokens/application/fixtures/AccessTokenFixtures.js';
import { AccessTokenStoreUnavailableError } from '../../../accessTokens/application/models/AccessTokenStoreUnavailableError.js';
import { IssueAccessTokenCommand } from '../../../accessTokens/application/models/IssueAccessTokenCommand.js';
import { type AccessTokenGenerator } from '../../../accessTokens/application/services/AccessTokenGenerator.js';
import { SendMailCommand } from '../../../mails/application/models/SendMailCommand.js';
import { SelfServiceAttemptAction } from '../../domain/models/SelfServiceAttemptAction.js';
import { UserRole } from '../../domain/models/UserRole.js';
import { type UserWithCredentialVersion } from '../../domain/models/UserWithCredentialVersion.js';
import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
import { type EmailVerificationMailBuilder } from '../builders/EmailVerificationMailBuilder.js';
import { type PasswordResetMailBuilder } from '../builders/PasswordResetMailBuilder.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { AuthenticateWithOAuthCommand } from '../models/AuthenticateWithOAuthCommand.js';
import { AuthenticateWithPasswordQuery } from '../models/AuthenticateWithPasswordQuery.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { ConsumeOAuthNonceCommand } from '../models/ConsumeOAuthNonceCommand.js';
import { ConsumeSelfServiceAttemptCommand } from '../models/ConsumeSelfServiceAttemptCommand.js';
import { CreateUserWithOAuthIdentityCommand } from '../models/CreateUserWithOAuthIdentityCommand.js';
import { CreateUserWithPasswordCommand } from '../models/CreateUserWithPasswordCommand.js';
import { EmailAlreadyVerifiedError } from '../models/EmailAlreadyVerifiedError.js';
import { EmailVerificationTokenInvalidError } from '../models/EmailVerificationTokenInvalidError.js';
import { IssueEmailVerificationCommand } from '../models/IssueEmailVerificationCommand.js';
import { IssuePasswordResetCommand } from '../models/IssuePasswordResetCommand.js';
import { OAuthIdentityAlreadyUsedError } from '../models/OAuthIdentityAlreadyUsedError.js';
import { OAuthProviderError } from '../models/OAuthProviderError.js';
import { PasswordResetTokenInvalidError } from '../models/PasswordResetTokenInvalidError.js';
import { ResetPasswordCommand } from '../models/ResetPasswordCommand.js';
import { type SelfServiceEmailVerification } from '../models/SelfServiceEmailVerification.js';
import { type SelfServiceEmailVerificationRequest } from '../models/SelfServiceEmailVerificationRequest.js';
import { type SelfServiceIdTokenCredentials } from '../models/SelfServiceIdTokenCredentials.js';
import { type SelfServicePasswordCredentials } from '../models/SelfServicePasswordCredentials.js';
import { type SelfServicePasswordReset } from '../models/SelfServicePasswordReset.js';
import { type SelfServicePasswordResetRequest } from '../models/SelfServicePasswordResetRequest.js';
import { TooManyAttemptsError } from '../models/TooManyAttemptsError.js';
import { UserEmailAlreadyUsedError } from '../models/UserEmailAlreadyUsedError.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { VerifyEmailCommand } from '../models/VerifyEmailCommand.js';
import { type EmailLinkTokenGenerator } from '../services/EmailLinkTokenGenerator.js';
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

function buildEmailVerification(): SelfServiceEmailVerification {
  return {
    clientAddress: CLIENT_ADDRESS,
    token: UserFixtures.anyEmailVerificationToken,
  };
}

function buildEmailVerificationRequest(): SelfServiceEmailVerificationRequest {
  return {
    clientAddress: CLIENT_ADDRESS,
    email: UserFixtures.any.email,
  };
}

function buildVerificationCommands(
  user: UserWithEmailVerification,
): [IssueEmailVerificationCommand | SendMailCommand][] {
  return [
    [
      new IssueEmailVerificationCommand(
        user.id,
        UserFixtures.anyEmailVerificationToken,
      ),
    ],
    [
      new SendMailCommand({
        ...UserFixtures.anyAccountMailContent,
        id: UserFixtures.anyMailId,
        to: user.email,
      }),
    ],
  ];
}

function buildPasswordReset(): SelfServicePasswordReset {
  return {
    clientAddress: CLIENT_ADDRESS,
    password: UserFixtures.anyPassword,
    token: UserFixtures.anyPasswordResetToken,
  };
}

function buildPasswordResetRequest(): SelfServicePasswordResetRequest {
  return {
    clientAddress: CLIENT_ADDRESS,
    email: UserFixtures.any.email,
  };
}

function buildPasswordResetCommands(
  user: UserWithEmailVerification,
): [IssuePasswordResetCommand | SendMailCommand][] {
  return [
    [
      new IssuePasswordResetCommand(
        user.id,
        UserFixtures.anyPasswordResetToken,
      ),
    ],
    [
      new SendMailCommand({
        ...UserFixtures.anyPasswordResetMailContent,
        id: UserFixtures.anyMailId,
        to: user.email,
      }),
    ],
  ];
}

async function catchError(run: () => Promise<unknown>): Promise<unknown> {
  try {
    await run();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

function buildIssueAccessTokenCommand(
  user: UserWithCredentialVersion,
): IssueAccessTokenCommand {
  return new IssueAccessTokenCommand(
    user.id,
    user.credentialVersion,
    AccessTokenFixtures.any,
    AccessTokenFixtures.anyExpiresAt,
  );
}

describe(UserSelfServiceInputPort, () => {
  let accessTokenGeneratorMock: Mocked<AccessTokenGenerator>;
  let commandBusMock: Mocked<CommandBus>;
  let emailVerificationMailBuilderMock: Mocked<
    Pick<EmailVerificationMailBuilder, 'build'>
  >;
  let emailLinkTokenGeneratorMock: Mocked<EmailLinkTokenGenerator>;
  let idTokenClaimsReaderMock: Mocked<
    Pick<IdTokenClaimsReader, 'readIssuerAndSubject'>
  >;
  let passwordResetMailBuilderMock: Mocked<
    Pick<PasswordResetMailBuilder, 'build'>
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
    emailLinkTokenGeneratorMock = {
      generate: vitest.fn(),
    };
    emailVerificationMailBuilderMock = {
      build: vitest.fn(),
    };
    passwordResetMailBuilderMock = {
      build: vitest.fn(),
    };
    accessTokenGeneratorMock = {
      generate: vitest.fn(),
    };

    userSelfServiceInputPort = new UserSelfServiceInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
      idTokenClaimsReaderMock as unknown as IdTokenClaimsReader,
      emailLinkTokenGeneratorMock,
      emailVerificationMailBuilderMock as unknown as EmailVerificationMailBuilder,
      passwordResetMailBuilderMock as unknown as PasswordResetMailBuilder,
      accessTokenGeneratorMock,
    );
  });

  function arrangeAccessToken(): void {
    vitest.useFakeTimers({
      toFake: ['Date'],
    });
    vitest.setSystemTime(AccessTokenFixtures.anyIssuedAt);

    accessTokenGeneratorMock.generate.mockReturnValueOnce(
      AccessTokenFixtures.any,
    );
  }

  function arrangeVerificationMail(): void {
    emailLinkTokenGeneratorMock.generate.mockReturnValueOnce(
      UserFixtures.anyEmailVerificationToken,
    );
    emailVerificationMailBuilderMock.build.mockReturnValueOnce(
      UserFixtures.anyAccountMailContent,
    );
    uuidV4GeneratorMock.generate.mockReturnValueOnce(UserFixtures.anyMailId);
  }

  describe('.signUpWithPassword', () => {
    describe('having password credentials', () => {
      let credentialsFixture: SelfServicePasswordCredentials;

      beforeAll(() => {
        credentialsFixture = buildPasswordCredentials();
      });

      describe('when called, and the follow-up find resolves a user', () => {
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withEmailVerifiedFalse;

          uuidV4GeneratorMock.generate.mockReturnValueOnce(userFixture.id);
          arrangeVerificationMail();
          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce([userFixture]);

          result =
            await userSelfServiceInputPort.signUpWithPassword(
              credentialsFixture,
            );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should count the sign-up, create a member, issue a token, then send the mail', () => {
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
            ...buildVerificationCommands(userFixture),
          ]);
        });

        it('should build the mail for the issued token', () => {
          expect(
            emailVerificationMailBuilderMock.build,
          ).toHaveBeenCalledExactlyOnceWith(
            UserFixtures.anyEmailVerificationToken,
          );
        });

        it('should send a UserFindQuery for the generated id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                ids: [userFixture.id],
              },
            }),
          );
        });

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe.each<[string, Error]>([
        ['unavailable', new MailServerUnavailableError()],
        ['rejected', new MailRejectedError()],
      ])(
        'when called, and the mail fails as %s',
        (_: string, mailErrorFixture: Error) => {
          let result: unknown;

          beforeAll(async () => {
            uuidV4GeneratorMock.generate.mockReturnValueOnce(
              UserFixtures.withEmailVerifiedFalse.id,
            );
            arrangeVerificationMail();
            commandBusMock.send
              .mockResolvedValueOnce(undefined)
              .mockResolvedValueOnce(undefined)
              .mockResolvedValueOnce(undefined)
              .mockRejectedValueOnce(mailErrorFixture);
            queryBusMock.send.mockResolvedValueOnce([
              UserFixtures.withEmailVerifiedFalse,
            ]);

            result =
              await userSelfServiceInputPort.signUpWithPassword(
                credentialsFixture,
              );
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should send the mail command', () => {
            expect(commandBusMock.send).toHaveBeenCalledTimes(4);
          });

          it('should return the created user', () => {
            expect(result).toStrictEqual(UserFixtures.withEmailVerifiedFalse);
          });
        },
      );

      describe('when called, and the mail fails as invalid', () => {
        let mailErrorFixture: MailInvalidError;
        let thrown: unknown;

        beforeAll(async () => {
          mailErrorFixture = new MailInvalidError();

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.withEmailVerifiedFalse.id,
          );
          arrangeVerificationMail();
          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(mailErrorFixture);
          queryBusMock.send.mockResolvedValueOnce([
            UserFixtures.withEmailVerifiedFalse,
          ]);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signUpWithPassword(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the mail error', () => {
          expect(thrown).toBe(mailErrorFixture);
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

        it('should send no mail', () => {
          expect(commandBusMock.send).toHaveBeenCalledTimes(2);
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
          queryBusMock.send.mockResolvedValueOnce([]);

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

  function arrangePasswordResetMail(): void {
    emailLinkTokenGeneratorMock.generate.mockReturnValueOnce(
      UserFixtures.anyPasswordResetToken,
    );
    passwordResetMailBuilderMock.build.mockReturnValueOnce(
      UserFixtures.anyPasswordResetMailContent,
    );
    uuidV4GeneratorMock.generate.mockReturnValueOnce(UserFixtures.anyMailId);
  }

  describe('.requestPasswordReset', () => {
    describe('having a password reset request', () => {
      let requestFixture: SelfServicePasswordResetRequest;
      let attemptCommandsFixture: [ConsumeSelfServiceAttemptCommand][];

      beforeAll(() => {
        requestFixture = buildPasswordResetRequest();
        attemptCommandsFixture = [
          [
            new ConsumeSelfServiceAttemptCommand(
              SelfServiceAttemptAction.passwordResetRequestByClientAddress,
              CLIENT_ADDRESS,
            ),
          ],
          [
            new ConsumeSelfServiceAttemptCommand(
              SelfServiceAttemptAction.passwordResetRequestByEmail,
              UserFixtures.any.email,
            ),
          ],
        ];
      });

      describe.each<[string, UserWithEmailVerification]>([
        ['a verified user', UserFixtures.any],
        ['an unverified user', UserFixtures.withEmailVerifiedFalse],
        ['a user without a password', UserFixtures.withPasswordSetFalse],
      ])(
        'when called, and the find resolves %s',
        (_: string, userFixture: UserWithEmailVerification) => {
          let result: unknown;

          beforeAll(async () => {
            arrangePasswordResetMail();
            commandBusMock.send.mockResolvedValue(undefined);
            queryBusMock.send.mockResolvedValueOnce([userFixture]);

            result =
              await userSelfServiceInputPort.requestPasswordReset(
                requestFixture,
              );
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should count both attempts, issue a reset token, then send the mail', () => {
            expect(commandBusMock.send.mock.calls).toStrictEqual([
              ...attemptCommandsFixture,
              ...buildPasswordResetCommands(userFixture),
            ]);
          });

          it('should build the mail from the reset token', () => {
            expect(
              passwordResetMailBuilderMock.build,
            ).toHaveBeenCalledExactlyOnceWith(
              UserFixtures.anyPasswordResetToken,
            );
          });

          it('should send a UserFindQuery for the email', () => {
            expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
              new UserFindQuery({
                filters: {
                  email: UserFixtures.any.email,
                },
              }),
            );
          });

          it('should return undefined', () => {
            expect(result).toBeUndefined();
          });
        },
      );

      describe('when called, and the find resolves no user', () => {
        let result: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          result =
            await userSelfServiceInputPort.requestPasswordReset(requestFixture);
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should count both attempts and send nothing else', () => {
          expect(commandBusMock.send.mock.calls).toStrictEqual(
            attemptCommandsFixture,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, Error]>([
        ['unavailable', new MailServerUnavailableError()],
        ['rejected', new MailRejectedError()],
      ])(
        'when called, and the mail fails as %s',
        (_: string, mailErrorFixture: Error) => {
          let result: unknown;

          beforeAll(async () => {
            arrangePasswordResetMail();
            commandBusMock.send
              .mockResolvedValueOnce(undefined)
              .mockResolvedValueOnce(undefined)
              .mockResolvedValueOnce(undefined)
              .mockRejectedValueOnce(mailErrorFixture);
            queryBusMock.send.mockResolvedValueOnce([UserFixtures.any]);

            result =
              await userSelfServiceInputPort.requestPasswordReset(
                requestFixture,
              );
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should return undefined', () => {
            expect(result).toBeUndefined();
          });
        },
      );

      describe('when called, and the mail fails as invalid', () => {
        let mailErrorFixture: MailInvalidError;
        let thrown: unknown;

        beforeAll(async () => {
          mailErrorFixture = new MailInvalidError();
          arrangePasswordResetMail();
          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(mailErrorFixture);
          queryBusMock.send.mockResolvedValueOnce([UserFixtures.any]);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.requestPasswordReset(requestFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the mail error', () => {
          expect(thrown).toBe(mailErrorFixture);
        });
      });

      describe.each<[string, number]>([
        ['the client address attempt', 1],
        ['the email attempt', 2],
      ])(
        'when called, and %s is over the limit',
        (_: string, refusedCommandPosition: number) => {
          let attemptErrorFixture: TooManyAttemptsError;
          let thrown: unknown;

          beforeAll(async () => {
            attemptErrorFixture = new TooManyAttemptsError(60);

            for (
              let position: number = 1;
              position < refusedCommandPosition;
              ++position
            ) {
              commandBusMock.send.mockResolvedValueOnce(undefined);
            }

            commandBusMock.send.mockRejectedValueOnce(attemptErrorFixture);

            thrown = await catchError(async () =>
              userSelfServiceInputPort.requestPasswordReset(requestFixture),
            );
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should reject with the attempt error', () => {
            expect(thrown).toBe(attemptErrorFixture);
          });

          it('should send no other command', () => {
            expect(commandBusMock.send).toHaveBeenCalledTimes(
              refusedCommandPosition,
            );
          });

          it('should not send a query', () => {
            expect(queryBusMock.send).not.toHaveBeenCalled();
          });
        },
      );
    });
  });

  describe('.resetPassword', () => {
    describe('having a password reset', () => {
      let resetFixture: SelfServicePasswordReset;

      beforeAll(() => {
        resetFixture = buildPasswordReset();
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValue(undefined);

          result = await userSelfServiceInputPort.resetPassword(resetFixture);
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should count the reset, then reset the password', () => {
          expect(commandBusMock.send.mock.calls).toStrictEqual([
            [
              new ConsumeSelfServiceAttemptCommand(
                SelfServiceAttemptAction.passwordResetByClientAddress,
                CLIENT_ADDRESS,
              ),
            ],
            [
              new ResetPasswordCommand(
                UserFixtures.anyPasswordResetToken,
                UserFixtures.anyPassword,
              ),
            ],
          ]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the attempt is over the limit', () => {
        let attemptErrorFixture: TooManyAttemptsError;
        let thrown: unknown;

        beforeAll(async () => {
          attemptErrorFixture = new TooManyAttemptsError(60);

          commandBusMock.send.mockRejectedValueOnce(attemptErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.resetPassword(resetFixture),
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
      });

      describe('when called, and the reset command rejects', () => {
        let resetErrorFixture: PasswordResetTokenInvalidError;
        let thrown: unknown;

        beforeAll(async () => {
          resetErrorFixture = new PasswordResetTokenInvalidError();

          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(resetErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.resetPassword(resetFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the reset error', () => {
          expect(thrown).toBe(resetErrorFixture);
        });
      });
    });
  });

  describe('.verifyEmail', () => {
    describe('having a verification', () => {
      let verificationFixture: SelfServiceEmailVerification;

      beforeAll(() => {
        verificationFixture = buildEmailVerification();
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValue(undefined);

          result =
            await userSelfServiceInputPort.verifyEmail(verificationFixture);
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should count the verification, then verify the token', () => {
          expect(commandBusMock.send.mock.calls).toStrictEqual([
            [
              new ConsumeSelfServiceAttemptCommand(
                SelfServiceAttemptAction.emailVerificationByClientAddress,
                CLIENT_ADDRESS,
              ),
            ],
            [new VerifyEmailCommand(UserFixtures.anyEmailVerificationToken)],
          ]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the attempt is over the limit', () => {
        let attemptErrorFixture: TooManyAttemptsError;
        let thrown: unknown;

        beforeAll(async () => {
          attemptErrorFixture = new TooManyAttemptsError(60);

          commandBusMock.send.mockRejectedValueOnce(attemptErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.verifyEmail(verificationFixture),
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
      });

      describe('when called, and the verify command rejects', () => {
        let verifyErrorFixture: EmailVerificationTokenInvalidError;
        let thrown: unknown;

        beforeAll(async () => {
          verifyErrorFixture = new EmailVerificationTokenInvalidError();

          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(verifyErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.verifyEmail(verificationFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the verify error', () => {
          expect(thrown).toBe(verifyErrorFixture);
        });
      });
    });
  });

  describe('.requestEmailVerification', () => {
    describe('having a verification request', () => {
      let requestFixture: SelfServiceEmailVerificationRequest;
      let attemptCommandsFixture: [ConsumeSelfServiceAttemptCommand][];

      beforeAll(() => {
        requestFixture = buildEmailVerificationRequest();
        attemptCommandsFixture = [
          [
            new ConsumeSelfServiceAttemptCommand(
              SelfServiceAttemptAction.emailVerificationRequestByClientAddress,
              CLIENT_ADDRESS,
            ),
          ],
          [
            new ConsumeSelfServiceAttemptCommand(
              SelfServiceAttemptAction.emailVerificationRequestByEmail,
              UserFixtures.any.email,
            ),
          ],
        ];
      });

      describe('when called, and the find resolves an unverified user', () => {
        let result: unknown;

        beforeAll(async () => {
          arrangeVerificationMail();
          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce([
            UserFixtures.withEmailVerifiedFalse,
          ]);

          result =
            await userSelfServiceInputPort.requestEmailVerification(
              requestFixture,
            );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should count both attempts, issue a token, then send the mail', () => {
          expect(commandBusMock.send.mock.calls).toStrictEqual([
            ...attemptCommandsFixture,
            ...buildVerificationCommands(UserFixtures.withEmailVerifiedFalse),
          ]);
        });

        it('should send a UserFindQuery for the email', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                email: UserFixtures.any.email,
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, UserWithEmailVerification[]]>([
        ['no user', []],
        ['a verified user', [UserFixtures.any]],
      ])(
        'when called, and the find resolves %s',
        (_: string, usersFixture: UserWithEmailVerification[]) => {
          let result: unknown;

          beforeAll(async () => {
            commandBusMock.send.mockResolvedValue(undefined);
            queryBusMock.send.mockResolvedValueOnce(usersFixture);

            result =
              await userSelfServiceInputPort.requestEmailVerification(
                requestFixture,
              );
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should count both attempts and send nothing else', () => {
            expect(commandBusMock.send.mock.calls).toStrictEqual(
              attemptCommandsFixture,
            );
          });

          it('should return undefined', () => {
            expect(result).toBeUndefined();
          });
        },
      );

      describe('when called, and a concurrent verification makes the issue command reject', () => {
        let result: unknown;

        beforeAll(async () => {
          arrangeVerificationMail();
          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(new EmailAlreadyVerifiedError());
          queryBusMock.send.mockResolvedValueOnce([
            UserFixtures.withEmailVerifiedFalse,
          ]);

          result =
            await userSelfServiceInputPort.requestEmailVerification(
              requestFixture,
            );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should send no mail', () => {
          expect(commandBusMock.send).toHaveBeenCalledTimes(3);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the mail fails as unavailable', () => {
        let result: unknown;

        beforeAll(async () => {
          arrangeVerificationMail();
          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(new MailServerUnavailableError());
          queryBusMock.send.mockResolvedValueOnce([
            UserFixtures.withEmailVerifiedFalse,
          ]);

          result =
            await userSelfServiceInputPort.requestEmailVerification(
              requestFixture,
            );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<[string, number]>([
        ['the client address attempt', 1],
        ['the email attempt', 2],
      ])(
        'when called, and %s is over the limit',
        (_: string, refusedCommandPosition: number) => {
          let attemptErrorFixture: TooManyAttemptsError;
          let thrown: unknown;

          beforeAll(async () => {
            attemptErrorFixture = new TooManyAttemptsError(60);

            for (
              let position: number = 1;
              position < refusedCommandPosition;
              ++position
            ) {
              commandBusMock.send.mockResolvedValueOnce(undefined);
            }

            commandBusMock.send.mockRejectedValueOnce(attemptErrorFixture);

            thrown = await catchError(async () =>
              userSelfServiceInputPort.requestEmailVerification(requestFixture),
            );
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should reject with the attempt error', () => {
            expect(thrown).toBe(attemptErrorFixture);
          });

          it('should send no other command', () => {
            expect(commandBusMock.send).toHaveBeenCalledTimes(
              refusedCommandPosition,
            );
          });

          it('should not send a query', () => {
            expect(queryBusMock.send).not.toHaveBeenCalled();
          });
        },
      );
    });
  });

  describe('.signUpWithOAuthIdentity', () => {
    describe('having ID token credentials', () => {
      let credentialsFixture: SelfServiceIdTokenCredentials;

      beforeAll(() => {
        credentialsFixture = buildIdTokenCredentials();
      });

      describe('when called, and the follow-up find resolves a user', () => {
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(userFixture.id)
            .mockReturnValueOnce(UserFixtures.anyIdentityId);
          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce([userFixture]);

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
              filters: {
                ids: [userFixture.id],
              },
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
          queryBusMock.send.mockResolvedValueOnce([]);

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

  describe('.signInWithPassword', () => {
    describe('having password credentials', () => {
      let credentialsFixture: SelfServicePasswordCredentials;

      beforeAll(() => {
        credentialsFixture = buildPasswordCredentials();
      });

      describe('when called', () => {
        let userFixture: UserWithCredentialVersion;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;

          arrangeAccessToken();
          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce(userFixture);

          result =
            await userSelfServiceInputPort.signInWithPassword(
              credentialsFixture,
            );
        });

        afterAll(() => {
          vitest.useRealTimers();
          vitest.resetAllMocks();
        });

        it('should count the address and the email, then issue an access token', () => {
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
            [buildIssueAccessTokenCommand(userFixture)],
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

        it('should return the grant', () => {
          expect(result).toStrictEqual({
            accessToken: AccessTokenFixtures.any,
            expiresAt: AccessTokenFixtures.anyExpiresAt,
            user: userFixture,
          });
        });
      });

      describe('when called, and the issue command rejects', () => {
        let storeErrorFixture: AccessTokenStoreUnavailableError;
        let thrown: unknown;

        beforeAll(async () => {
          storeErrorFixture = new AccessTokenStoreUnavailableError();

          arrangeAccessToken();
          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(storeErrorFixture);
          queryBusMock.send.mockResolvedValueOnce(UserFixtures.any);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signInWithPassword(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.useRealTimers();
          vitest.resetAllMocks();
        });

        it('should reject with the store error', () => {
          expect(thrown).toBe(storeErrorFixture);
        });
      });

      describe('when called, and the client address attempt is over the limit', () => {
        let attemptErrorFixture: TooManyAttemptsError;
        let thrown: unknown;

        beforeAll(async () => {
          attemptErrorFixture = new TooManyAttemptsError(60);

          commandBusMock.send.mockRejectedValueOnce(attemptErrorFixture);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signInWithPassword(credentialsFixture),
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
            userSelfServiceInputPort.signInWithPassword(credentialsFixture),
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
            userSelfServiceInputPort.signInWithPassword(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the authentication error', () => {
          expect(thrown).toBe(authenticationErrorFixture);
        });

        it('should not issue an access token', () => {
          expect(accessTokenGeneratorMock.generate).not.toHaveBeenCalled();
          expect(commandBusMock.send).toHaveBeenCalledTimes(2);
        });
      });
    });
  });

  describe('.signInWithOAuth', () => {
    describe('having ID token credentials', () => {
      let credentialsFixture: SelfServiceIdTokenCredentials;

      beforeAll(() => {
        credentialsFixture = buildIdTokenCredentials();
      });

      describe('when called, and the find by identity resolves a user', () => {
        let userFixture: UserWithCredentialVersion;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;

          arrangeAccessToken();
          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send.mockResolvedValue(undefined);
          idTokenClaimsReaderMock.readIssuerAndSubject.mockReturnValueOnce({
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          });
          queryBusMock.send.mockResolvedValueOnce([userFixture]);

          result =
            await userSelfServiceInputPort.signInWithOAuth(credentialsFixture);
        });

        afterAll(() => {
          vitest.useRealTimers();
          vitest.resetAllMocks();
        });

        it('should count the sign-in, consume the nonce, authenticate, then issue an access token', () => {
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
            [buildIssueAccessTokenCommand(userFixture)],
          ]);
        });

        it('should send a UserFindQuery for the identity', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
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

        it('should return the grant', () => {
          expect(result).toStrictEqual({
            accessToken: AccessTokenFixtures.any,
            expiresAt: AccessTokenFixtures.anyExpiresAt,
            user: userFixture,
          });
        });
      });

      describe('when called, and the issue command rejects', () => {
        let storeErrorFixture: AccessTokenStoreUnavailableError;
        let thrown: unknown;

        beforeAll(async () => {
          storeErrorFixture = new AccessTokenStoreUnavailableError();

          arrangeAccessToken();
          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce(undefined)
            .mockRejectedValueOnce(storeErrorFixture);
          idTokenClaimsReaderMock.readIssuerAndSubject.mockReturnValueOnce({
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          });
          queryBusMock.send.mockResolvedValueOnce([
            UserFixtures.withOAuthIdentity,
          ]);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signInWithOAuth(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.useRealTimers();
          vitest.resetAllMocks();
        });

        it('should reject with the store error', () => {
          expect(thrown).toBe(storeErrorFixture);
        });
      });

      describe('when called, and the find by identity resolves no users', () => {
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
          queryBusMock.send.mockResolvedValueOnce([]);

          thrown = await catchError(async () =>
            userSelfServiceInputPort.signInWithOAuth(credentialsFixture),
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should throw AuthenticationFailedError', () => {
          expect(thrown).toBeInstanceOf(AuthenticationFailedError);
        });

        it('should not issue an access token', () => {
          expect(accessTokenGeneratorMock.generate).not.toHaveBeenCalled();
          expect(commandBusMock.send).toHaveBeenCalledTimes(3);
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
            userSelfServiceInputPort.signInWithOAuth(credentialsFixture),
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
            userSelfServiceInputPort.signInWithOAuth(credentialsFixture),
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
            userSelfServiceInputPort.signInWithOAuth(credentialsFixture),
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
