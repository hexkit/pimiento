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
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import {
  EnvContainerModule as MetricsEnvContainerModule,
  MetricsPrometheusContainerModule,
} from '@pimiento/backend-metrics';
import {
  EnvContainerModule,
  StoreContainerModule,
  StoreManagerContainerModule,
  StorePrismaContainerModule,
  UserDirectoryContainerModule,
  UserEntityRefContainerModule,
} from '@pimiento/backend-store-application';
import { storesEventsSerializers } from '@pimiento/backend-store-store-events';
import { Container } from 'inversify';

import { StoreGrpcEnvContainerModule } from '../../env/adapter/inversify/modules/StoreGrpcEnvContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { StoreManagerGrpcContainerModule } from '../../storeManagers/adapter/inversify/modules/StoreManagerGrpcContainerModule.js';
import { StoreGrpcContainerModule } from '../../stores/adapter/inversify/modules/StoreGrpcContainerModule.js';

const METRICS_SERVICE_NAME: string = 'store-grpc';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_AMQP_URL',
  'PIMIENTO_METRICS_HOST',
  'PIMIENTO_METRICS_PORT',
  'PIMIENTO_STORE_AUTH_GRPC_ADDRESS',
  'PIMIENTO_STORE_DATABASE_URL',
  'PIMIENTO_STORE_GRPC_HOST',
  'PIMIENTO_STORE_GRPC_PORT',
];

export async function buildStoreGrpcContainer(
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
    new StoreGrpcEnvContainerModule(),
    new StorePrismaContainerModule(),
    new StoreContainerModule(),
    new UserDirectoryContainerModule(),
    new UserEntityRefContainerModule(),
    new StoreManagerContainerModule(),
    new MetricsEnvContainerModule(),
    new MetricsPrometheusContainerModule({
      serviceName: METRICS_SERVICE_NAME,
    }),
    new AmqpEnvContainerModule(),
    new AmqpContainerModule(logger, { serializers: storesEventsSerializers }),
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
    new StoreGrpcContainerModule(),
    new StoreManagerGrpcContainerModule(),
  );

  return container;
}
