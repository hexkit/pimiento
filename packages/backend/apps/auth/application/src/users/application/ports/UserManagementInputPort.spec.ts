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

import { SendMailCommand } from '../../../mails/application/models/SendMailCommand.js';
import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
import { type EmailVerificationMailBuilder } from '../builders/EmailVerificationMailBuilder.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { AuthenticateWithOAuthCommand } from '../models/AuthenticateWithOAuthCommand.js';
import { AuthenticateWithPasswordQuery } from '../models/AuthenticateWithPasswordQuery.js';
import { AuthenticationFailedError } from '../models/AuthenticationFailedError.js';
import { CreateUserWithOAuthIdentityCommand } from '../models/CreateUserWithOAuthIdentityCommand.js';
import { CreateUserWithPasswordCommand } from '../models/CreateUserWithPasswordCommand.js';
import { DeleteManyUsersCommand } from '../models/DeleteManyUsersCommand.js';
import { EmailVerificationTokenInvalidError } from '../models/EmailVerificationTokenInvalidError.js';
import { IssueEmailVerificationCommand } from '../models/IssueEmailVerificationCommand.js';
import { LinkOAuthIdentityCommand } from '../models/LinkOAuthIdentityCommand.js';
import { SetUserPasswordCommand } from '../models/SetUserPasswordCommand.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import { type UserToCreateWithOAuthIdentity } from '../models/UserToCreateWithOAuthIdentity.js';
import { type UserToCreateWithPassword } from '../models/UserToCreateWithPassword.js';
import { VerifyEmailCommand } from '../models/VerifyEmailCommand.js';
import { type EmailLinkTokenGenerator } from '../services/EmailLinkTokenGenerator.js';
import { type IdTokenClaimsReader } from '../services/IdTokenClaimsReader.js';
import { type UuidV4Generator } from '../services/UuidV4Generator.js';
import { UserManagementInputPort } from './UserManagementInputPort.js';

async function flushPromises(): Promise<void> {
  await new Promise<void>((resolve: () => void): void => {
    setImmediate(resolve);
  });
}

describe(UserManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let emailVerificationMailBuilderMock: Mocked<
    Pick<EmailVerificationMailBuilder, 'build'>
  >;
  let emailLinkTokenGeneratorMock: Mocked<EmailLinkTokenGenerator>;
  let idTokenClaimsReaderMock: Mocked<
    Pick<IdTokenClaimsReader, 'readIssuerAndSubject'>
  >;
  let queryBusMock: Mocked<QueryBus>;
  let userManagementInputPort: UserManagementInputPort;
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

    userManagementInputPort = new UserManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
      idTokenClaimsReaderMock as unknown as IdTokenClaimsReader,
      emailLinkTokenGeneratorMock,
      emailVerificationMailBuilderMock as unknown as EmailVerificationMailBuilder,
    );
  });

  function arrangeVerificationMail(): void {
    emailLinkTokenGeneratorMock.generate.mockReturnValueOnce(
      UserFixtures.anyEmailVerificationToken,
    );
    emailVerificationMailBuilderMock.build.mockReturnValueOnce(
      UserFixtures.anyAccountMailContent,
    );
    uuidV4GeneratorMock.generate.mockReturnValueOnce(UserFixtures.anyMailId);
  }

  describe('.createWithPassword', () => {
    describe('having a user to create', () => {
      let userToCreateFixture: UserToCreateWithPassword;

      beforeAll(() => {
        userToCreateFixture = {
          email: UserFixtures.any.email,
          password: UserFixtures.anyPassword,
          roles: UserFixtures.withRolesAdminAndMember,
        };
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
            await userManagementInputPort.createWithPassword(
              userToCreateFixture,
            );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should create the user, issue a token, then send the mail', () => {
          expect(commandBusMock.send.mock.calls).toStrictEqual([
            [
              new CreateUserWithPasswordCommand(
                userFixture.id,
                userToCreateFixture.email,
                userToCreateFixture.password,
                userToCreateFixture.roles,
              ),
            ],
            [
              new IssueEmailVerificationCommand(
                userFixture.id,
                UserFixtures.anyEmailVerificationToken,
              ),
            ],
            [
              new SendMailCommand({
                ...UserFixtures.anyAccountMailContent,
                id: UserFixtures.anyMailId,
                to: userFixture.email,
              }),
            ],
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

      describe('when called, and the command is pending', () => {
        let queryCallCountBeforeCommandResolved: number;
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withEmailVerifiedFalse;

          let resolveCommand: () => void = (): void => undefined;

          uuidV4GeneratorMock.generate.mockReturnValueOnce(userFixture.id);
          arrangeVerificationMail();
          commandBusMock.send
            .mockReturnValueOnce(
              new Promise<void>((resolve: () => void): void => {
                resolveCommand = resolve;
              }),
            )
            .mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce([userFixture]);

          const resultPromise: Promise<UserWithEmailVerification> =
            userManagementInputPort.createWithPassword(userToCreateFixture);

          await flushPromises();

          queryCallCountBeforeCommandResolved =
            queryBusMock.send.mock.calls.length;

          resolveCommand();

          result = await resultPromise;
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should not send a query before the command resolves', () => {
          expect(queryCallCountBeforeCommandResolved).toBe(0);
        });

        it('should send a UserFindQuery for the generated id after the command resolves', () => {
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
              .mockRejectedValueOnce(mailErrorFixture);
            queryBusMock.send.mockResolvedValueOnce([
              UserFixtures.withEmailVerifiedFalse,
            ]);

            result =
              await userManagementInputPort.createWithPassword(
                userToCreateFixture,
              );
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should send the mail command', () => {
            expect(commandBusMock.send).toHaveBeenCalledTimes(3);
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
            .mockRejectedValueOnce(mailErrorFixture);
          queryBusMock.send.mockResolvedValueOnce([
            UserFixtures.withEmailVerifiedFalse,
          ]);

          try {
            await userManagementInputPort.createWithPassword(
              userToCreateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the mail error', () => {
          expect(thrown).toBe(mailErrorFixture);
        });
      });

      describe('when called, and the follow-up find resolves null', () => {
        let thrown: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce(UserFixtures.any.id);
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await userManagementInputPort.createWithPassword(
              userToCreateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should throw UserNotFoundError', () => {
          expect(thrown).toBeInstanceOf(UserNotFoundError);
        });

        it('should send no mail', () => {
          expect(commandBusMock.send).toHaveBeenCalledTimes(1);
        });
      });

      describe('when called, and commandBus.send() rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command rejected');

          uuidV4GeneratorMock.generate.mockReturnValueOnce(UserFixtures.any.id);
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await userManagementInputPort.createWithPassword(
              userToCreateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should send no mail', () => {
          expect(commandBusMock.send).toHaveBeenCalledTimes(1);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a user to create with a password of 7 code points', () => {
      describe('when called', () => {
        let userToCreateFixture: UserToCreateWithPassword;
        let userFixture: UserWithEmailVerification;

        beforeAll(async () => {
          userFixture = UserFixtures.withEmailVerifiedFalse;
          userToCreateFixture = {
            email: userFixture.email,
            password: UserFixtures.withPasswordOf7CodePoints,
            roles: UserFixtures.withRolesMember,
          };

          uuidV4GeneratorMock.generate.mockReturnValueOnce(userFixture.id);
          arrangeVerificationMail();
          commandBusMock.send.mockResolvedValue(undefined);
          queryBusMock.send.mockResolvedValueOnce([userFixture]);

          await userManagementInputPort.createWithPassword(userToCreateFixture);
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should send a CreateUserWithPasswordCommand with the password unchanged', () => {
          expect(commandBusMock.send).toHaveBeenNthCalledWith(
            1,
            new CreateUserWithPasswordCommand(
              userFixture.id,
              userToCreateFixture.email,
              UserFixtures.withPasswordOf7CodePoints,
              userToCreateFixture.roles,
            ),
          );
        });
      });
    });
  });

  describe('.verifyEmail', () => {
    describe('having a token', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);

          result = await userManagementInputPort.verifyEmail(
            UserFixtures.anyEmailVerificationToken,
          );
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should send a VerifyEmailCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new VerifyEmailCommand(UserFixtures.anyEmailVerificationToken),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and commandBus.send() rejects', () => {
        let verifyErrorFixture: EmailVerificationTokenInvalidError;
        let thrown: unknown;

        beforeAll(async () => {
          verifyErrorFixture = new EmailVerificationTokenInvalidError();

          commandBusMock.send.mockRejectedValueOnce(verifyErrorFixture);

          try {
            await userManagementInputPort.verifyEmail(
              UserFixtures.anyEmailVerificationToken,
            );
          } catch (error: unknown) {
            thrown = error;
          }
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

  describe('.createWithOAuthIdentity', () => {
    describe('having a user to create', () => {
      let userToCreateFixture: UserToCreateWithOAuthIdentity;

      beforeAll(() => {
        userToCreateFixture = {
          idToken: UserFixtures.anyIdToken,
          roles: UserFixtures.withRolesMember,
        };
      });

      describe('when called, and the follow-up find resolves a user', () => {
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(userFixture.id)
            .mockReturnValueOnce(UserFixtures.anyIdentityId);
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([userFixture]);

          result =
            await userManagementInputPort.createWithOAuthIdentity(
              userToCreateFixture,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call uuidV4Generator.generate() twice', () => {
          expect(uuidV4GeneratorMock.generate).toHaveBeenCalledTimes(2);
        });

        it('should send a CreateUserWithOAuthIdentityCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateUserWithOAuthIdentityCommand(
              userFixture.id,
              UserFixtures.anyIdentityId,
              userToCreateFixture.idToken,
              userToCreateFixture.roles,
            ),
          );
        });

        it('should send a UserFindQuery for the user id, not the identity id', () => {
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

      describe('when called, and the follow-up find resolves null', () => {
        let thrown: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(UserFixtures.any.id)
            .mockReturnValueOnce(UserFixtures.anyIdentityId);
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await userManagementInputPort.createWithOAuthIdentity(
              userToCreateFixture,
            );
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
      });

      describe('when called, and commandBus.send() rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command rejected');

          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(UserFixtures.any.id)
            .mockReturnValueOnce(UserFixtures.anyIdentityId);
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await userManagementInputPort.createWithOAuthIdentity(
              userToCreateFixture,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.setPassword', () => {
    describe('having a user id and a password', () => {
      describe('when called, and the follow-up find resolves a user', () => {
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;

          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([userFixture]);

          result = await userManagementInputPort.setPassword(
            userFixture.id,
            UserFixtures.anyPassword,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call uuidV4Generator.generate()', () => {
          expect(uuidV4GeneratorMock.generate).not.toHaveBeenCalled();
        });

        it('should send a SetUserPasswordCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new SetUserPasswordCommand(
              userFixture.id,
              UserFixtures.anyPassword,
            ),
          );
        });

        it('should send a UserFindQuery for the user id', () => {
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

      describe('when called, and the follow-up find resolves null', () => {
        let thrown: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await userManagementInputPort.setPassword(
              UserFixtures.any.id,
              UserFixtures.anyPassword,
            );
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
      });

      describe('when called, and commandBus.send() rejects', () => {
        let commandErrorFixture: UserNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new UserNotFoundError();

          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await userManagementInputPort.setPassword(
              UserFixtures.any.id,
              UserFixtures.anyPassword,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.linkOAuthIdentity', () => {
    describe('having a user id and an id token', () => {
      describe('when called, and the follow-up find resolves a user', () => {
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([userFixture]);

          result = await userManagementInputPort.linkOAuthIdentity(
            userFixture.id,
            UserFixtures.anyIdToken,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call uuidV4Generator.generate() once', () => {
          expect(uuidV4GeneratorMock.generate).toHaveBeenCalledTimes(1);
        });

        it('should send a LinkOAuthIdentityCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new LinkOAuthIdentityCommand(
              userFixture.id,
              UserFixtures.anyIdentityId,
              UserFixtures.anyIdToken,
            ),
          );
        });

        it('should send a UserFindQuery for the user id, not the identity id', () => {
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

      describe('when called, and the link was already present', () => {
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([userFixture]);

          result = await userManagementInputPort.linkOAuthIdentity(
            userFixture.id,
            UserFixtures.anyIdToken,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a UserFindQuery for the supplied user id', () => {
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

      describe('when called, and the follow-up find resolves null', () => {
        let thrown: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send.mockResolvedValueOnce(undefined);
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await userManagementInputPort.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyIdToken,
            );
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
      });

      describe('when called, and commandBus.send() rejects', () => {
        let commandErrorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new Error('command rejected');

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await userManagementInputPort.linkOAuthIdentity(
              UserFixtures.any.id,
              UserFixtures.anyIdToken,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.authenticateWithPassword', () => {
    describe('having an email and a password', () => {
      describe('when called', () => {
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;

          queryBusMock.send.mockResolvedValueOnce(userFixture);

          result = await userManagementInputPort.authenticateWithPassword(
            userFixture.email,
            UserFixtures.anyPassword,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an AuthenticateWithPasswordQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new AuthenticateWithPasswordQuery(
              userFixture.email,
              UserFixtures.anyPassword,
            ),
          );
        });

        it('should not send a command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe('when called, and queryBus.send() rejects', () => {
        let queryErrorFixture: AuthenticationFailedError;
        let thrown: unknown;

        beforeAll(async () => {
          queryErrorFixture = new AuthenticationFailedError();

          queryBusMock.send.mockRejectedValueOnce(queryErrorFixture);

          try {
            await userManagementInputPort.authenticateWithPassword(
              UserFixtures.any.email,
              UserFixtures.anyPassword,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the query error', () => {
          expect(thrown).toBe(queryErrorFixture);
        });
      });
    });
  });

  describe('.authenticateWithOAuth', () => {
    describe('having an id token', () => {
      describe('when called, and the find by identity resolves a user', () => {
        let readerCallCountBeforeCommandResolved: number;
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.withOAuthIdentity;

          let resolveCommand: () => void = (): void => undefined;

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send.mockReturnValueOnce(
            new Promise<void>((resolve: () => void): void => {
              resolveCommand = resolve;
            }),
          );
          idTokenClaimsReaderMock.readIssuerAndSubject.mockReturnValueOnce({
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          });
          queryBusMock.send.mockResolvedValueOnce([userFixture]);

          const resultPromise: Promise<UserWithEmailVerification> =
            userManagementInputPort.authenticateWithOAuth(
              UserFixtures.anyIdToken,
            );

          await flushPromises();

          readerCallCountBeforeCommandResolved =
            idTokenClaimsReaderMock.readIssuerAndSubject.mock.calls.length;

          resolveCommand();

          result = await resultPromise;
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call uuidV4Generator.generate() once', () => {
          expect(uuidV4GeneratorMock.generate).toHaveBeenCalledTimes(1);
        });

        it('should send an AuthenticateWithOAuthCommand', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new AuthenticateWithOAuthCommand(
              UserFixtures.anyIdentityId,
              UserFixtures.anyIdToken,
            ),
          );
        });

        it('should not call idTokenClaimsReader.readIssuerAndSubject() before the command resolves', () => {
          expect(readerCallCountBeforeCommandResolved).toBe(0);
        });

        it('should call idTokenClaimsReader.readIssuerAndSubject()', () => {
          expect(
            idTokenClaimsReaderMock.readIssuerAndSubject,
          ).toHaveBeenCalledExactlyOnceWith(UserFixtures.anyIdToken);
        });

        it('should call idTokenClaimsReader.readIssuerAndSubject() after commandBus.send()', () => {
          expect(commandBusMock.send.mock.invocationCallOrder[0]).toBeLessThan(
            idTokenClaimsReaderMock.readIssuerAndSubject.mock
              .invocationCallOrder[0] as number,
          );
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

        it('should return the user', () => {
          expect(result).toBe(userFixture);
        });
      });

      describe('when called, and the find by identity resolves no users', () => {
        let thrown: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send.mockResolvedValueOnce(undefined);
          idTokenClaimsReaderMock.readIssuerAndSubject.mockReturnValueOnce({
            issuer: UserFixtures.anyIssuer,
            subject: UserFixtures.anySubject,
          });
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await userManagementInputPort.authenticateWithOAuth(
              UserFixtures.anyIdToken,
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

      describe('when called, and commandBus.send() rejects', () => {
        let commandErrorFixture: AuthenticationFailedError;
        let thrown: unknown;

        beforeAll(async () => {
          commandErrorFixture = new AuthenticationFailedError();

          uuidV4GeneratorMock.generate.mockReturnValueOnce(
            UserFixtures.anyIdentityId,
          );
          commandBusMock.send.mockRejectedValueOnce(commandErrorFixture);

          try {
            await userManagementInputPort.authenticateWithOAuth(
              UserFixtures.anyIdToken,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(commandErrorFixture);
        });

        it('should not call idTokenClaimsReader.readIssuerAndSubject()', () => {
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

  describe('.deleteMany', () => {
    describe('having user ids', () => {
      let idsFixture: string[];

      beforeAll(() => {
        idsFixture = [UserFixtures.any.id];
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          commandBusMock.send.mockResolvedValueOnce(undefined);

          result = await userManagementInputPort.deleteMany(idsFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call commandBus.send()', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyUsersCommand(idsFixture),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.find', () => {
    describe('having an email and an id', () => {
      describe('when called', () => {
        let propertiesFixture: { email: string; id: string };
        let userFixture: UserWithEmailVerification;
        let result: unknown;

        beforeAll(async () => {
          userFixture = UserFixtures.any;
          propertiesFixture = {
            email: userFixture.email,
            id: userFixture.id,
          };

          queryBusMock.send.mockResolvedValueOnce([userFixture]);

          result = await userManagementInputPort.find(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a UserFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                email: propertiesFixture.email,
                ids: [propertiesFixture.id],
              },
            }),
          );
        });

        it('should return the first user', () => {
          expect(result).toBe(userFixture);
        });
      });
    });

    describe('having an id', () => {
      describe('when called, and queryBus.send() resolves no users', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await userManagementInputPort.find({
            id: UserFixtures.any.id,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a UserFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery({
              filters: {
                email: undefined,
                ids: [UserFixtures.any.id],
              },
            }),
          );
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having no email and no id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await userManagementInputPort.find({});
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call queryBus.send()', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having find properties', () => {
      describe('when called', () => {
        let propertiesFixture: UserFindQuery;
        let usersFixture: UserWithEmailVerification[];
        let result: unknown;

        beforeAll(async () => {
          propertiesFixture = {
            filters: { emailLike: 'smith' },
            pagination: { page: 2, pageSize: 20 },
          };
          usersFixture = [UserFixtures.any];

          queryBusMock.send.mockResolvedValueOnce(usersFixture);

          result = await userManagementInputPort.findMany(propertiesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a UserFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UserFindQuery(propertiesFixture),
          );
        });

        it('should return the query result', () => {
          expect(result).toBe(usersFixture);
        });
      });
    });
  });
});
