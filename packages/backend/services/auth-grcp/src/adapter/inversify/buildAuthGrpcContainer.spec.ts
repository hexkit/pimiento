import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  type CommandBus,
  type EventBus,
  type MessageRouteConfig,
  type QueryBus,
  type TransportProvider,
} from '@inversifyjs/framework-cqrs';
import { type Logger } from '@inversifyjs/logger';
import { amqpTransportProviderIdentifier } from '@pimiento/backend-amqp';
import {
  AccessTokenInputPort,
  EnvironmentService,
  SendMailCommand,
  UserSelfServiceInputPort,
} from '@pimiento/backend-auth-application';
import { usersEventsSerializers } from '@pimiento/backend-auth-user-events';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { type Container, type ContainerModuleLoadOptions } from 'inversify';

import { AccessTokenGrpcService } from '../../accessTokens/adapter/grpc/services/AccessTokenGrpcService.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { UserGrpcErrorFilter } from '../../users/adapter/grpc/filters/UserGrpcErrorFilter.js';
import { UserGrpcService } from '../../users/adapter/grpc/services/UserGrpcService.js';
import { UserSelfServiceGrpcService } from '../../users/adapter/grpc/services/UserSelfServiceGrpcService.js';
import { buildAuthGrpcContainer } from './buildAuthGrpcContainer.js';

interface AmqpTransportDeclarationFields {
  address: string;
  connectionIdentifier: string | symbol;
}

const mailSmtpTransporterIdentifier: symbol = Symbol.for(
  'mail.SmtpTransporter',
);

const ENV_FILE_FIXTURE: Readonly<Record<string, string>> = {
  PIMIENTO_AMQP_URL: 'amqp://pimiento:pimiento@127.0.0.1:5672/pimiento',
  PIMIENTO_AUTH_DATABASE_URL:
    'postgresql://pimiento:pimiento@localhost:5432/pimiento_auth',
  PIMIENTO_AUTH_EMAIL_VERIFICATION_URL: 'http://localhost:5173/verify-email',
  PIMIENTO_AUTH_GRPC_HOST: '127.0.0.1',
  PIMIENTO_AUTH_GRPC_PORT: '50999',
  PIMIENTO_AUTH_PASSWORD_RESET_URL: 'http://localhost:5173/reset-password',
  PIMIENTO_AUTH_REDIS_URL: 'redis://localhost:6379',
  PIMIENTO_MAIL_FROM_ADDRESS: 'no-reply@pimiento.test',
  PIMIENTO_MAIL_FROM_NAME: 'Pimiento',
  PIMIENTO_MAIL_SMTP_URL: 'smtp://127.0.0.1:1025',
  PIMIENTO_METRICS_HOST: '127.0.0.1',
  PIMIENTO_METRICS_PORT: '9467',
};

const {
  amqpContainerModuleConstructorMock,
  envFileMock,
  transportProviderFake,
} = vitest.hoisted(() => ({
  amqpContainerModuleConstructorMock: vitest.fn(),
  envFileMock: vitest.fn(),
  transportProviderFake: {
    getConfigList: vitest.fn(() => []),
    getIdentifier: vitest.fn(() =>
      Symbol.for('@inversifyjs/framework-cqrs-amqp/v1Dot0/transportIdentifier'),
    ),
    initialize: vitest.fn(async () => undefined),
    send: vitest.fn(async () => undefined),
  },
}));

vitest.mock(import('@inversifyjs/config-dotenv'), () => ({
  envFile: envFileMock,
}));

vitest.mock(import('@pimiento/backend-amqp'), async (importOriginal) => {
  const actual: Awaited<ReturnType<typeof importOriginal>> =
    await importOriginal();
  const { ContainerModule } = await import('inversify');

  class AmqpContainerModuleFake extends ContainerModule {
    constructor(logger: Logger, moduleOptions?: unknown) {
      super((options: ContainerModuleLoadOptions) => {
        options
          .bind(actual.amqpTransportProviderIdentifier)
          .toConstantValue(transportProviderFake as never);
      });

      amqpContainerModuleConstructorMock(logger, moduleOptions);
    }
  }

  return {
    ...actual,
    AmqpContainerModule: AmqpContainerModuleFake,
  };
});

describe(buildAuthGrpcContainer, () => {
  describe('when called', () => {
    let loggerFixture: Logger;
    let container: Container;

    let sendMailMock: ReturnType<typeof vitest.fn>;

    beforeAll(async () => {
      vitest.stubEnv('PIMIENTO_AUTH_GRPC_PORT', '50000');

      envFileMock.mockReturnValueOnce({
        load: async (): Promise<Record<string, string>> => ({
          ...ENV_FILE_FIXTURE,
        }),
      });

      sendMailMock = vitest.fn(async () => ({
        accepted: ['jsmith@example.com'],
        rejected: [],
      }));

      loggerFixture = Symbol() as unknown as Logger;

      container = await buildAuthGrpcContainer(loggerFixture);

      container.unbind(mailSmtpTransporterIdentifier);
      container.bind(mailSmtpTransporterIdentifier).toConstantValue({
        close: vitest.fn(),
        sendMail: sendMailMock,
      });
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it('should build the AMQP container module with the logger and the users events serializers', () => {
      expect(
        amqpContainerModuleConstructorMock,
      ).toHaveBeenCalledExactlyOnceWith(loggerFixture, {
        serializers: usersEventsSerializers,
      });
    });

    it('should bind the AMQP transport provider', () => {
      expect(
        container.get<TransportProvider<unknown>>(
          amqpTransportProviderIdentifier,
        ),
      ).toBe(transportProviderFake);
    });

    it('should initialize the AMQP transport provider with the users events routes', () => {
      const [, , messageRouteConfigList]: [
        unknown,
        unknown,
        Iterable<MessageRouteConfig>,
      ] = transportProviderFake.initialize.mock.calls[0] as unknown as [
        unknown,
        unknown,
        Iterable<MessageRouteConfig>,
      ];

      expect(
        [...messageRouteConfigList].map(
          (messageRouteConfig: MessageRouteConfig) => {
            const declaration: AmqpTransportDeclarationFields =
              messageRouteConfig.transport as unknown as AmqpTransportDeclarationFields;

            return {
              address: declaration.address,
              connectionIdentifier: declaration.connectionIdentifier,
              messageIdentifier: messageRouteConfig.message.identifier,
            };
          },
        ),
      ).toStrictEqual([
        {
          address: '/exchanges/users.events/auth.users.created',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'auth.users.created',
        },
        {
          address: '/exchanges/users.events/auth.users.deleted',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'auth.users.deleted',
        },
      ]);
    });

    it('should bind UserGrpcErrorFilter as a singleton', () => {
      const firstBinding: UserGrpcErrorFilter =
        container.get(UserGrpcErrorFilter);

      expect(firstBinding).toBeInstanceOf(UserGrpcErrorFilter);
      expect(container.get(UserGrpcErrorFilter)).toBe(firstBinding);
    });

    it('should bind UserSelfServiceGrpcService as a singleton', () => {
      const firstBinding: UserSelfServiceGrpcService = container.get(
        UserSelfServiceGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(UserSelfServiceGrpcService);
      expect(container.get(UserSelfServiceGrpcService)).toBe(firstBinding);
    });

    it('should bind AccessTokenGrpcService as a singleton', () => {
      const firstBinding: AccessTokenGrpcService = container.get(
        AccessTokenGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(AccessTokenGrpcService);
      expect(container.get(AccessTokenGrpcService)).toBe(firstBinding);
    });

    it('should bind UserSelfServiceInputPort', () => {
      expect(container.get(UserSelfServiceInputPort)).toBeInstanceOf(
        UserSelfServiceInputPort,
      );
    });

    it('should bind AccessTokenInputPort', () => {
      expect(container.get(AccessTokenInputPort)).toBeInstanceOf(
        AccessTokenInputPort,
      );
    });

    it('should bind UserGrpcService as a singleton', () => {
      const firstBinding: UserGrpcService = container.get(UserGrpcService);
      const secondBinding: UserGrpcService = container.get(UserGrpcService);

      expect(firstBinding).toBeInstanceOf(UserGrpcService);
      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process command bus as a singleton', () => {
      const firstBinding: CommandBus = container.get(commandBusIdentifier);
      const secondBinding: CommandBus = container.get(commandBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process event bus as a singleton', () => {
      const firstBinding: EventBus = container.get(eventBusIdentifier);
      const secondBinding: EventBus = container.get(eventBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process query bus as a singleton', () => {
      const firstBinding: QueryBus = container.get(queryBusIdentifier);
      const secondBinding: QueryBus = container.get(queryBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should read the environment from the .env file only', () => {
      expect(container.get(EnvironmentService).get().grpcPort).toBe('50999');
    });

    describe('when a SendMailCommand is sent on the process command bus', () => {
      beforeAll(async () => {
        await container.get<CommandBus>(commandBusIdentifier).send(
          new SendMailCommand({
            id: '40000000-0000-4000-8000-000000000001',
            subject: 'Verify your email address',
            text: 'Open the link below to verify your email address.',
            to: 'jsmith@example.com',
          }),
        );
      });

      it('should send one mail through the mail transporter', () => {
        expect(sendMailMock).toHaveBeenCalledTimes(1);
      });
    });
  });
});
