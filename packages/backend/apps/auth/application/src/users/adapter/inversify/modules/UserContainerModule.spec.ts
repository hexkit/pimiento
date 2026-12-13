import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import {
  type CommandBus,
  CqrsProvider,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container } from 'inversify';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { authRedisClientIdentifier } from '../../../../redis/adapter/inversify/models/AuthRedisClient.js';
import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { AuthenticateWithOAuthCommandHandler } from '../../../application/handlers/AuthenticateWithOAuthCommandHandler.js';
import { AuthenticateWithPasswordQueryHandler } from '../../../application/handlers/AuthenticateWithPasswordQueryHandler.js';
import { CreateUserWithOAuthIdentityCommandHandler } from '../../../application/handlers/CreateUserWithOAuthIdentityCommandHandler.js';
import { CreateUserWithPasswordCommandHandler } from '../../../application/handlers/CreateUserWithPasswordCommandHandler.js';
import { LinkOAuthIdentityCommandHandler } from '../../../application/handlers/LinkOAuthIdentityCommandHandler.js';
import { SetUserPasswordCommandHandler } from '../../../application/handlers/SetUserPasswordCommandHandler.js';
import { UserFindByOAuthIdentityQueryHandler } from '../../../application/handlers/UserFindByOAuthIdentityQueryHandler.js';
import { UserFindQueryHandler } from '../../../application/handlers/UserFindQueryHandler.js';
import { CreateUserWithPasswordCommand } from '../../../application/models/CreateUserWithPasswordCommand.js';
import {
  type OAuthIdTokenOutputPort,
  oauthIdTokenOutputPortIdentifier,
} from '../../../application/ports/OAuthIdTokenOutputPort.js';
import {
  type PasswordHasherOutputPort,
  passwordHasherOutputPortIdentifier,
} from '../../../application/ports/PasswordHasherOutputPort.js';
import { UserManagementInputPort } from '../../../application/ports/UserManagementInputPort.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../../../application/ports/UserPersistenceOutputPort.js';
import { IdTokenClaimsReader } from '../../../application/services/IdTokenClaimsReader.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { OAuthIssuerService } from '../../../domain/services/OAuthIssuerService.js';
import { UserService } from '../../../domain/services/UserService.js';
import { OAuthProviderHttpClient } from '../../http/services/OAuthProviderHttpClient.js';
import { OAuthIdTokenJoseAdapter } from '../../jose/adapters/OAuthIdTokenJoseAdapter.js';
import { PasswordHasherNodeAdapter } from '../../node/adapters/PasswordHasherNodeAdapter.js';
import { UserPersistencePrismaAdapter } from '../../prisma/adapters/UserPersistencePrismaAdapter.js';
import { OAuthProviderRedisCache } from '../../redis/services/OAuthProviderRedisCache.js';
import { UserContainerModule } from './UserContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindInfrastructure(container: Container, prismaClient: object): void {
  container.bind(prismaClientServiceIdentifier).toConstantValue(prismaClient);
  container.bind(authRedisClientIdentifier).toConstantValue({
    close: vitest.fn(),
    get: vitest.fn(),
    isOpen: false,
    set: vitest.fn(),
  });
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
        const queryBus: QueryBus = {
          send: async <TResult = unknown>(): Promise<TResult> =>
            undefined as TResult,
        };

        container = new Container();

        container.bind(commandBusIdentifier).toConstantValue(commandBus);
        container.bind(queryBusIdentifier).toConstantValue(queryBus);
        bindInfrastructure(container, {});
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

      it('should bind UserFindByOAuthIdentityQueryHandler as a singleton', () => {
        const firstBinding: UserFindByOAuthIdentityQueryHandler = container.get(
          UserFindByOAuthIdentityQueryHandler,
        );
        const secondBinding: UserFindByOAuthIdentityQueryHandler =
          container.get(UserFindByOAuthIdentityQueryHandler);

        expect(firstBinding).toBeInstanceOf(
          UserFindByOAuthIdentityQueryHandler,
        );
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

      it('should bind UuidV4Generator as a singleton', () => {
        const firstBinding: UuidV4Generator = container.get(UuidV4Generator);
        const secondBinding: UuidV4Generator = container.get(UuidV4Generator);

        expect(firstBinding).toBeInstanceOf(UuidV4Generator);
        expect(secondBinding).toBe(firstBinding);
      });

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

      beforeAll(async () => {
        createMock = vitest.fn(async () => ({}));

        const container: Container = new Container();

        bindInfrastructure(container, {
          user: {
            create: createMock,
          },
        });
        container.load(new UserContainerModule());

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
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
    });
  });
});
