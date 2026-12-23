import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import {
  type CommandBus,
  CqrsProvider,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';
import { type RedisClientType } from 'redis';

import { AccessTokenGenerator } from '../../../../accessTokens/application/services/AccessTokenGenerator.js';
import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { authRedisClientIdentifier } from '../../../../redis/adapter/inversify/models/authRedisClientIdentifier.js';
import { EmailVerificationMailBuilder } from '../../../application/builders/EmailVerificationMailBuilder.js';
import { PasswordResetMailBuilder } from '../../../application/builders/PasswordResetMailBuilder.js';
import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { AuthenticateWithOAuthCommandHandler } from '../../../application/handlers/AuthenticateWithOAuthCommandHandler.js';
import { AuthenticateWithPasswordQueryHandler } from '../../../application/handlers/AuthenticateWithPasswordQueryHandler.js';
import { ConsumeOAuthNonceCommandHandler } from '../../../application/handlers/ConsumeOAuthNonceCommandHandler.js';
import { ConsumeSelfServiceAttemptCommandHandler } from '../../../application/handlers/ConsumeSelfServiceAttemptCommandHandler.js';
import { CreateUserWithOAuthIdentityCommandHandler } from '../../../application/handlers/CreateUserWithOAuthIdentityCommandHandler.js';
import { CreateUserWithPasswordCommandHandler } from '../../../application/handlers/CreateUserWithPasswordCommandHandler.js';
import { DeleteManyUsersCommandHandler } from '../../../application/handlers/DeleteManyUsersCommandHandler.js';
import { IssueEmailVerificationCommandHandler } from '../../../application/handlers/IssueEmailVerificationCommandHandler.js';
import { IssuePasswordResetCommandHandler } from '../../../application/handlers/IssuePasswordResetCommandHandler.js';
import { LinkOAuthIdentityCommandHandler } from '../../../application/handlers/LinkOAuthIdentityCommandHandler.js';
import { ResetPasswordCommandHandler } from '../../../application/handlers/ResetPasswordCommandHandler.js';
import { SetUserPasswordCommandHandler } from '../../../application/handlers/SetUserPasswordCommandHandler.js';
import { UserFindQueryHandler } from '../../../application/handlers/UserFindQueryHandler.js';
import { VerifyEmailCommandHandler } from '../../../application/handlers/VerifyEmailCommandHandler.js';
import { CreateUserWithPasswordCommand } from '../../../application/models/CreateUserWithPasswordCommand.js';
import { ResetPasswordCommand } from '../../../application/models/ResetPasswordCommand.js';
import { UsersCreatedEvent } from '../../../application/models/UsersCreatedEvent.js';
import { VerifyEmailCommand } from '../../../application/models/VerifyEmailCommand.js';
import {
  type OAuthIdTokenOutputPort,
  oauthIdTokenOutputPortIdentifier,
} from '../../../application/ports/OAuthIdTokenOutputPort.js';
import {
  type OAuthNonceOutputPort,
  oauthNonceOutputPortIdentifier,
} from '../../../application/ports/OAuthNonceOutputPort.js';
import {
  type PasswordCredentialPersistenceOutputPort,
  passwordCredentialPersistenceOutputPortIdentifier,
} from '../../../application/ports/PasswordCredentialPersistenceOutputPort.js';
import {
  type PasswordHasherOutputPort,
  passwordHasherOutputPortIdentifier,
} from '../../../application/ports/PasswordHasherOutputPort.js';
import {
  type SelfServiceAttemptOutputPort,
  selfServiceAttemptOutputPortIdentifier,
} from '../../../application/ports/SelfServiceAttemptOutputPort.js';
import {
  type UserEventOutputPort,
  userEventOutputPortIdentifier,
} from '../../../application/ports/UserEventOutputPort.js';
import { UserManagementInputPort } from '../../../application/ports/UserManagementInputPort.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../../../application/ports/UserPersistenceOutputPort.js';
import { UserSelfServiceInputPort } from '../../../application/ports/UserSelfServiceInputPort.js';
import { EmailLinkTokenGenerator } from '../../../application/services/EmailLinkTokenGenerator.js';
import { IdTokenClaimsReader } from '../../../application/services/IdTokenClaimsReader.js';
import { UserFindQueryValidator } from '../../../application/services/UserFindQueryValidator.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { OAuthIssuerService } from '../../../domain/services/OAuthIssuerService.js';
import { UserService } from '../../../domain/services/UserService.js';
import {
  type RecordedSend,
  RecordingAmqpTransportProvider,
} from '../../amqp/fixtures/RecordingAmqpTransportProvider.js';
import { UserEventCqrsAdapter } from '../../cqrs/adapters/UserEventCqrsAdapter.js';
import { OAuthProviderHttpClient } from '../../http/services/OAuthProviderHttpClient.js';
import { OAuthIdTokenJoseAdapter } from '../../jose/adapters/OAuthIdTokenJoseAdapter.js';
import { PasswordHasherNodeAdapter } from '../../node/adapters/PasswordHasherNodeAdapter.js';
import { PasswordCredentialPersistencePrismaAdapter } from '../../prisma/adapters/PasswordCredentialPersistencePrismaAdapter.js';
import { UserPersistencePrismaAdapter } from '../../prisma/adapters/UserPersistencePrismaAdapter.js';
import { OAuthNonceRedisAdapter } from '../../redis/adapters/OAuthNonceRedisAdapter.js';
import { SelfServiceAttemptRedisAdapter } from '../../redis/adapters/SelfServiceAttemptRedisAdapter.js';
import { OAuthProviderRedisCache } from '../../redis/services/OAuthProviderRedisCache.js';
import { UserContainerModule } from './UserContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindInfrastructure(container: Container, prismaClient: object): void {
  container.bind(prismaClientServiceIdentifier).toConstantValue(prismaClient);
  container
    .bind(authRedisClientIdentifier)
    .toConstantValue({} as RedisClientType);
  container.bind(EnvironmentService).toConstantValue({
    get: () => EnvironmentFixtures.any,
  } as unknown as EnvironmentService);
}

describe(UserContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const commandBus: CommandBus = {
          send: async (): Promise<void> => undefined,
        };
        const eventBus: EventBus = {
          send: (): void => undefined,
        };
        const queryBus: QueryBus = {
          send: async <TResult = unknown>(): Promise<TResult> =>
            undefined as TResult,
        };

        container = new Container();

        container.bind(commandBusIdentifier).toConstantValue(commandBus);
        container.bind(eventBusIdentifier).toConstantValue(eventBus);
        container.bind(queryBusIdentifier).toConstantValue(queryBus);
        bindInfrastructure(container, {});
        container.bind(AccessTokenGenerator).toSelf();
        container.load(new UserContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind AuthenticateWithOAuthCommandHandler as a singleton', () => {
        const firstBinding: AuthenticateWithOAuthCommandHandler = container.get(
          AuthenticateWithOAuthCommandHandler,
        );
        const secondBinding: AuthenticateWithOAuthCommandHandler =
          container.get(AuthenticateWithOAuthCommandHandler);

        expect(firstBinding).toBeInstanceOf(
          AuthenticateWithOAuthCommandHandler,
        );
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind AuthenticateWithPasswordQueryHandler as a singleton', () => {
        const firstBinding: AuthenticateWithPasswordQueryHandler =
          container.get(AuthenticateWithPasswordQueryHandler);
        const secondBinding: AuthenticateWithPasswordQueryHandler =
          container.get(AuthenticateWithPasswordQueryHandler);

        expect(firstBinding).toBeInstanceOf(
          AuthenticateWithPasswordQueryHandler,
        );
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind CreateUserWithOAuthIdentityCommandHandler as a singleton', () => {
        const firstBinding: CreateUserWithOAuthIdentityCommandHandler =
          container.get(CreateUserWithOAuthIdentityCommandHandler);
        const secondBinding: CreateUserWithOAuthIdentityCommandHandler =
          container.get(CreateUserWithOAuthIdentityCommandHandler);

        expect(firstBinding).toBeInstanceOf(
          CreateUserWithOAuthIdentityCommandHandler,
        );
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind CreateUserWithPasswordCommandHandler as a singleton', () => {
        const firstBinding: CreateUserWithPasswordCommandHandler =
          container.get(CreateUserWithPasswordCommandHandler);
        const secondBinding: CreateUserWithPasswordCommandHandler =
          container.get(CreateUserWithPasswordCommandHandler);

        expect(firstBinding).toBeInstanceOf(
          CreateUserWithPasswordCommandHandler,
        );
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind LinkOAuthIdentityCommandHandler as a singleton', () => {
        const firstBinding: LinkOAuthIdentityCommandHandler = container.get(
          LinkOAuthIdentityCommandHandler,
        );
        const secondBinding: LinkOAuthIdentityCommandHandler = container.get(
          LinkOAuthIdentityCommandHandler,
        );

        expect(firstBinding).toBeInstanceOf(LinkOAuthIdentityCommandHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind DeleteManyUsersCommandHandler as a singleton', () => {
        const firstBinding: DeleteManyUsersCommandHandler = container.get(
          DeleteManyUsersCommandHandler,
        );
        const secondBinding: DeleteManyUsersCommandHandler = container.get(
          DeleteManyUsersCommandHandler,
        );

        expect(firstBinding).toBeInstanceOf(DeleteManyUsersCommandHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind SetUserPasswordCommandHandler as a singleton', () => {
        const firstBinding: SetUserPasswordCommandHandler = container.get(
          SetUserPasswordCommandHandler,
        );
        const secondBinding: SetUserPasswordCommandHandler = container.get(
          SetUserPasswordCommandHandler,
        );

        expect(firstBinding).toBeInstanceOf(SetUserPasswordCommandHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind UserFindQueryHandler as a singleton', () => {
        const firstBinding: UserFindQueryHandler =
          container.get(UserFindQueryHandler);
        const secondBinding: UserFindQueryHandler =
          container.get(UserFindQueryHandler);

        expect(firstBinding).toBeInstanceOf(UserFindQueryHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind ConsumeOAuthNonceCommandHandler as a singleton', () => {
        const firstBinding: ConsumeOAuthNonceCommandHandler = container.get(
          ConsumeOAuthNonceCommandHandler,
        );
        const secondBinding: ConsumeOAuthNonceCommandHandler = container.get(
          ConsumeOAuthNonceCommandHandler,
        );

        expect(firstBinding).toBeInstanceOf(ConsumeOAuthNonceCommandHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind ConsumeSelfServiceAttemptCommandHandler as a singleton', () => {
        const firstBinding: ConsumeSelfServiceAttemptCommandHandler =
          container.get(ConsumeSelfServiceAttemptCommandHandler);
        const secondBinding: ConsumeSelfServiceAttemptCommandHandler =
          container.get(ConsumeSelfServiceAttemptCommandHandler);

        expect(firstBinding).toBeInstanceOf(
          ConsumeSelfServiceAttemptCommandHandler,
        );
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind UuidV4Generator as a singleton', () => {
        const firstBinding: UuidV4Generator = container.get(UuidV4Generator);
        const secondBinding: UuidV4Generator = container.get(UuidV4Generator);

        expect(firstBinding).toBeInstanceOf(UuidV4Generator);
        expect(secondBinding).toBe(firstBinding);
      });

      it.each<[string, Newable<object>]>([
        [
          'IssueEmailVerificationCommandHandler',
          IssueEmailVerificationCommandHandler,
        ],
        ['VerifyEmailCommandHandler', VerifyEmailCommandHandler],
        ['EmailLinkTokenGenerator', EmailLinkTokenGenerator],
        ['EmailVerificationMailBuilder', EmailVerificationMailBuilder],
        ['IssuePasswordResetCommandHandler', IssuePasswordResetCommandHandler],
        ['ResetPasswordCommandHandler', ResetPasswordCommandHandler],
        ['PasswordResetMailBuilder', PasswordResetMailBuilder],
        ['UserFindQueryValidator', UserFindQueryValidator],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);
          const secondBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(secondBinding).toBe(firstBinding);
        },
      );

      it('should bind IdTokenClaimsReader as a singleton', () => {
        const firstBinding: IdTokenClaimsReader =
          container.get(IdTokenClaimsReader);
        const secondBinding: IdTokenClaimsReader =
          container.get(IdTokenClaimsReader);

        expect(firstBinding).toBeInstanceOf(IdTokenClaimsReader);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind OAuthProviderHttpClient as a singleton', () => {
        const firstBinding: OAuthProviderHttpClient = container.get(
          OAuthProviderHttpClient,
        );
        const secondBinding: OAuthProviderHttpClient = container.get(
          OAuthProviderHttpClient,
        );

        expect(firstBinding).toBeInstanceOf(OAuthProviderHttpClient);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind OAuthProviderRedisCache as a singleton', () => {
        const firstBinding: OAuthProviderRedisCache = container.get(
          OAuthProviderRedisCache,
        );
        const secondBinding: OAuthProviderRedisCache = container.get(
          OAuthProviderRedisCache,
        );

        expect(firstBinding).toBeInstanceOf(OAuthProviderRedisCache);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind passwordCredentialPersistenceOutputPortIdentifier as a singleton', () => {
        const firstBinding: PasswordCredentialPersistenceOutputPort =
          container.get(passwordCredentialPersistenceOutputPortIdentifier);
        const secondBinding: PasswordCredentialPersistenceOutputPort =
          container.get(passwordCredentialPersistenceOutputPortIdentifier);

        expect(firstBinding).toBeInstanceOf(
          PasswordCredentialPersistencePrismaAdapter,
        );
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind userPersistenceOutputPortIdentifier as a singleton', () => {
        const firstBinding: UserPersistenceOutputPort = container.get(
          userPersistenceOutputPortIdentifier,
        );
        const secondBinding: UserPersistenceOutputPort = container.get(
          userPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(UserPersistencePrismaAdapter);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind passwordHasherOutputPortIdentifier as a singleton', () => {
        const firstBinding: PasswordHasherOutputPort = container.get(
          passwordHasherOutputPortIdentifier,
        );
        const secondBinding: PasswordHasherOutputPort = container.get(
          passwordHasherOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(PasswordHasherNodeAdapter);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind oauthIdTokenOutputPortIdentifier as a singleton', () => {
        const firstBinding: OAuthIdTokenOutputPort = container.get(
          oauthIdTokenOutputPortIdentifier,
        );
        const secondBinding: OAuthIdTokenOutputPort = container.get(
          oauthIdTokenOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(OAuthIdTokenJoseAdapter);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind oauthNonceOutputPortIdentifier as a singleton', () => {
        const firstBinding: OAuthNonceOutputPort = container.get(
          oauthNonceOutputPortIdentifier,
        );
        const secondBinding: OAuthNonceOutputPort = container.get(
          oauthNonceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(OAuthNonceRedisAdapter);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind selfServiceAttemptOutputPortIdentifier as a singleton', () => {
        const firstBinding: SelfServiceAttemptOutputPort = container.get(
          selfServiceAttemptOutputPortIdentifier,
        );
        const secondBinding: SelfServiceAttemptOutputPort = container.get(
          selfServiceAttemptOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(SelfServiceAttemptRedisAdapter);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind UserManagementInputPort as a singleton', () => {
        const firstBinding: UserManagementInputPort = container.get(
          UserManagementInputPort,
        );
        const secondBinding: UserManagementInputPort = container.get(
          UserManagementInputPort,
        );

        expect(firstBinding).toBeInstanceOf(UserManagementInputPort);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind UserSelfServiceInputPort as a singleton', () => {
        const firstBinding: UserSelfServiceInputPort = container.get(
          UserSelfServiceInputPort,
        );
        const secondBinding: UserSelfServiceInputPort = container.get(
          UserSelfServiceInputPort,
        );

        expect(firstBinding).toBeInstanceOf(UserSelfServiceInputPort);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind userEventOutputPortIdentifier to UserEventCqrsAdapter as a singleton', () => {
        const firstBinding: UserEventOutputPort = container.get(
          userEventOutputPortIdentifier,
        );
        const secondBinding: UserEventOutputPort = container.get(
          userEventOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(UserEventCqrsAdapter);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should not bind UserService', () => {
        expect(container.isBound(UserService)).toBe(false);
      });

      it('should not bind OAuthIssuerService', () => {
        expect(container.isBound(OAuthIssuerService)).toBe(false);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a CreateUserWithPasswordCommand is sent', () => {
      let createMock: ReturnType<typeof vitest.fn>;
      let transportProvider: RecordingAmqpTransportProvider;

      beforeAll(async () => {
        createMock = vitest.fn(async () => ({}));
        transportProvider = new RecordingAmqpTransportProvider();

        const container: Container = new Container();

        bindInfrastructure(container, {
          user: {
            create: createMock,
          },
        });
        container.load(new UserContainerModule());

        const provider: CqrsProvider = new CqrsProvider([transportProvider], {
          logger: false,
        });

        await provider.provide(container);

        container
          .bind(eventBusIdentifier)
          .toConstantValue(provider.getEventBus());

        await provider
          .getCommandBus()
          .send(
            new CreateUserWithPasswordCommand(
              UserFixtures.any.id,
              'JSmith@Example.com',
              UserFixtures.anyPassword,
              UserFixtures.withRolesMember,
            ),
          );
      });

      it('should handle the command through the sync transport', () => {
        expect(createMock).toHaveBeenCalledExactlyOnceWith({
          data: {
            email: UserFixtures.any.email,
            id: UserFixtures.any.id,
            passwordCredential: {
              create: {
                passwordHash: expect.stringMatching(/^scrypt\$16384\$8\$1\$/),
              },
            },
            roles: UserFixtures.withRolesMember,
          },
        });
      });

      it('should send one UsersCreatedEvent through the AMQP transport', () => {
        expect(transportProvider.sends).toStrictEqual<RecordedSend[]>([
          {
            message: new UsersCreatedEvent([UserFixtures.any.id]),
            params: {
              address: '/exchanges/users.events/auth.users.created',
              connectionIdentifier: amqpConnectionIdentifier,
            },
          },
        ]);
      });
    });

    describe('when a VerifyEmailCommand is sent', () => {
      let deleteManyMock: ReturnType<typeof vitest.fn>;
      let findUniqueMock: ReturnType<typeof vitest.fn>;
      let updateMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        deleteManyMock = vitest.fn(async () => ({ count: 1 }));
        findUniqueMock = vitest.fn(async () => ({
          expiresAt: new Date(Date.now() + 60_000),
          tokenHash: UserFixtures.anyEmailVerificationTokenHash,
          userId: UserFixtures.any.id,
        }));
        updateMock = vitest.fn(async () => ({}));

        const transactionClient: object = {
          emailVerificationToken: {
            deleteMany: deleteManyMock,
            findUnique: findUniqueMock,
          },
          user: {
            update: updateMock,
          },
        };

        const container: Container = new Container();

        bindInfrastructure(container, {
          $transaction: async (
            callback: (transaction: object) => Promise<unknown>,
          ): Promise<unknown> => callback(transactionClient),
        });
        container.load(new UserContainerModule());

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider
          .getCommandBus()
          .send(new VerifyEmailCommand(UserFixtures.anyEmailVerificationToken));
      });

      it('should mark the email verified through the persistence adapter', () => {
        expect(updateMock).toHaveBeenCalledExactlyOnceWith({
          data: {
            emailVerified: true,
          },
          where: {
            id: UserFixtures.any.id,
          },
        });
      });
    });

    describe('when a ResetPasswordCommand is sent', () => {
      let passwordCredentialUpsertMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        passwordCredentialUpsertMock = vitest.fn(async () => ({}));

        const transactionClient: object = {
          emailVerificationToken: {
            deleteMany: vitest.fn(async () => ({ count: 0 })),
          },
          passwordCredential: {
            upsert: passwordCredentialUpsertMock,
          },
          passwordResetToken: {
            deleteMany: vitest.fn(async () => ({ count: 1 })),
            findUnique: vitest.fn(async () => ({
              expiresAt: new Date(Date.now() + 60_000),
              tokenHash: UserFixtures.anyPasswordResetTokenHash,
              userId: UserFixtures.any.id,
            })),
          },
          user: {
            update: vitest.fn(async () => ({})),
          },
        };

        const container: Container = new Container();

        bindInfrastructure(container, {
          $transaction: async (
            callback: (transaction: object) => Promise<unknown>,
          ): Promise<unknown> => callback(transactionClient),
        });
        container.load(new UserContainerModule());

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider
          .getCommandBus()
          .send(
            new ResetPasswordCommand(
              UserFixtures.anyPasswordResetToken,
              UserFixtures.anyPassword,
            ),
          );
      });

      it('should store the new password hash through the persistence adapter', () => {
        expect(passwordCredentialUpsertMock).toHaveBeenCalledExactlyOnceWith({
          create: {
            passwordHash: expect.stringMatching(/^scrypt\$16384\$8\$1\$/),
            userId: UserFixtures.any.id,
          },
          update: {
            passwordHash: expect.stringMatching(/^scrypt\$16384\$8\$1\$/),
          },
          where: {
            userId: UserFixtures.any.id,
          },
        });
      });
    });
  });
});
