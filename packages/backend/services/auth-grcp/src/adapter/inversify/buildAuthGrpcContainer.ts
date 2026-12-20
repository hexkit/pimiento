import 'reflect-metadata';

import { env } from 'node:process';

import { ConfigContainerModule, type ConfigObject } from '@inversifyjs/config';
import { envFile } from '@inversifyjs/config-dotenv';
import {
  type CommandBus,
  CqrsProvider,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { type Logger } from '@inversifyjs/logger';
import {
  AmqpContainerModule,
  EnvContainerModule as AmqpEnvContainerModule,
  amqpTransportProviderIdentifier,
} from '@pimiento/backend-amqp';
import {
  AccessTokenContainerModule,
  EnvContainerModule,
  AuthPrismaContainerModule,
  AuthRedisContainerModule,
  MailContainerModule,
  selfServiceAttemptLimitVariableNames,
  UserContainerModule,
} from '@pimiento/backend-auth-application';
import { usersEventsSerializers } from '@pimiento/backend-auth-user-events';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import {
  EnvContainerModule as MailEnvContainerModule,
  MailSmtpContainerModule,
} from '@pimiento/backend-mail';
import {
  EnvContainerModule as MetricsEnvContainerModule,
  MetricsPrometheusContainerModule,
} from '@pimiento/backend-metrics';
import { Container } from 'inversify';

import { AccessTokenGrpcContainerModule } from '../../accessTokens/adapter/inversify/modules/AccessTokenGrpcContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { UserGrpcContainerModule } from '../../users/adapter/inversify/modules/UserGrpcContainerModule.js';

const METRICS_SERVICE_NAME: string = 'auth-grpc';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_AUTH_DATABASE_URL',
  'PIMIENTO_AUTH_EMAIL_VERIFICATION_URL',
  'PIMIENTO_AUTH_GRPC_HOST',
  'PIMIENTO_AUTH_GRPC_PORT',
  'PIMIENTO_AUTH_OAUTH_ISSUERS',
  'PIMIENTO_AUTH_PASSWORD_RESET_URL',
  'PIMIENTO_AUTH_REDIS_URL',
  ...Object.values(selfServiceAttemptLimitVariableNames),
  'PIMIENTO_AMQP_URL',
  'PIMIENTO_MAIL_FROM_ADDRESS',
  'PIMIENTO_MAIL_FROM_NAME',
  'PIMIENTO_MAIL_SMTP_URL',
  'PIMIENTO_METRICS_HOST',
  'PIMIENTO_METRICS_PORT',
];

export async function buildAuthGrpcContainer(
  logger: Logger,
): Promise<Container> {
  const container: Container = new Container();

  container.bind(loggerServiceIdentifier).toConstantValue(logger);

  await container.loadAsync(
    ConfigContainerModule.fromOptions({
      source: {
        load: async (): Promise<ConfigObject> => {
          const config: ConfigObject = await envFile({
            path: ['.env'],
          }).load();

          for (const name of PROCESS_ENVIRONMENT_NAMES) {
            const value: string | undefined = env[name];

            if (value !== undefined) {
              config[name] = value;
            }
          }

          return config;
        },
      },
    }),
    new EnvContainerModule(),
    new AuthPrismaContainerModule(),
    new AuthRedisContainerModule(),
    new UserContainerModule(),
    new AccessTokenContainerModule(),
    new MailEnvContainerModule(),
    new MailSmtpContainerModule(),
    new MailContainerModule(),
    new MetricsEnvContainerModule(),
    new MetricsPrometheusContainerModule({
      serviceName: METRICS_SERVICE_NAME,
    }),
    new AmqpEnvContainerModule(),
    new AmqpContainerModule(logger, { serializers: usersEventsSerializers }),
  );

  const provider: CqrsProvider = new CqrsProvider(
    [container.get(amqpTransportProviderIdentifier)],
    {
      logger: false,
    },
  );

  await provider.provide(container);

  const commandBus: CommandBus = provider.getCommandBus();
  const eventBus: EventBus = provider.getEventBus();
  const queryBus: QueryBus = provider.getQueryBus();

  container.bind(commandBusIdentifier).toConstantValue(commandBus);
  container.bind(eventBusIdentifier).toConstantValue(eventBus);
  container.bind(queryBusIdentifier).toConstantValue(queryBus);

  await container.loadAsync(
    new UserGrpcContainerModule(),
    new AccessTokenGrpcContainerModule(),
  );

  return container;
}
