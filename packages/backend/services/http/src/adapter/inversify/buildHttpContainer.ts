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
  AccessTokenContainerModule,
  AuthPrismaContainerModule,
  AuthRedisContainerModule,
  EnvContainerModule,
  UserContainerModule,
  UserSelfServiceContainerModule,
} from '@pimiento/backend-auth-application';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import {
  EnvContainerModule as MailEnvContainerModule,
  MailContainerModule,
  MailSmtpContainerModule,
} from '@pimiento/backend-mail-application';
import {
  EnvContainerModule as StoreEnvContainerModule,
  StoreContainerModule,
  StorePrismaContainerModule,
} from '@pimiento/backend-store-application';
import { Container } from 'inversify';

import { HttpEnvContainerModule } from '../../env/adapter/inversify/modules/HttpEnvContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { ProblemHttpContainerModule } from '../../problems/adapter/inversify/modules/ProblemHttpContainerModule.js';
import { StoreHttpContainerModule } from '../../stores/adapter/inversify/modules/StoreHttpContainerModule.js';
import { UserHttpContainerModule } from '../../users/adapter/inversify/modules/UserHttpContainerModule.js';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_AUTH_DATABASE_URL',
  'PIMIENTO_AUTH_EMAIL_VERIFICATION_URL',
  'PIMIENTO_AUTH_GRPC_HOST',
  'PIMIENTO_AUTH_GRPC_PORT',
  'PIMIENTO_AUTH_OAUTH_ISSUERS',
  'PIMIENTO_AUTH_PASSWORD_RESET_URL',
  'PIMIENTO_AUTH_REDIS_URL',
  'PIMIENTO_HTTP_ALLOWED_ORIGINS',
  'PIMIENTO_HTTP_FORWARDING_SECRETS',
  'PIMIENTO_HTTP_HOST',
  'PIMIENTO_HTTP_PORT',
  'PIMIENTO_HTTP_TRUST_PROXY_HOPS',
  'PIMIENTO_MAIL_FROM_ADDRESS',
  'PIMIENTO_MAIL_FROM_NAME',
  'PIMIENTO_MAIL_SMTP_URL',
  'PIMIENTO_STORE_DATABASE_URL',
  'PIMIENTO_STORE_GRPC_HOST',
  'PIMIENTO_STORE_GRPC_PORT',
];

export async function buildHttpContainer(logger: Logger): Promise<Container> {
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
    new HttpEnvContainerModule(),
    new AuthPrismaContainerModule(),
    new AuthRedisContainerModule(),
    new UserContainerModule(),
    new UserSelfServiceContainerModule(),
    new AccessTokenContainerModule(),
    new MailEnvContainerModule(),
    new MailSmtpContainerModule(),
    new MailContainerModule(),
    new StoreEnvContainerModule(),
    new StorePrismaContainerModule(),
    new StoreContainerModule(),
  );

  const provider: CqrsProvider = new CqrsProvider([], {
    logger: false,
  });

  await provider.provide(container);

  const commandBus: CommandBus = provider.getCommandBus();
  const eventBus: EventBus = provider.getEventBus();
  const queryBus: QueryBus = provider.getQueryBus();

  container.bind(commandBusIdentifier).toConstantValue(commandBus);
  container.bind(eventBusIdentifier).toConstantValue(eventBus);
  container.bind(queryBusIdentifier).toConstantValue(queryBus);

  await container.loadAsync(
    new ProblemHttpContainerModule(),
    new StoreHttpContainerModule(),
    new UserHttpContainerModule(),
  );

  return container;
}
