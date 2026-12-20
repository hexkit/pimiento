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
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import {
  EnvContainerModule,
  FulfillmentPrismaContainerModule,
  FulfillmentSetContainerModule,
  ServiceZoneContainerModule,
  StoreDirectoryContainerModule,
  StoreEntityRefContainerModule,
  UuidContainerModule,
} from '@pimiento/backend-fulfillment-application';
import {
  EnvContainerModule as MetricsEnvContainerModule,
  MetricsPrometheusContainerModule,
} from '@pimiento/backend-metrics';
import { Container } from 'inversify';

import { FulfillmentGrpcEnvContainerModule } from '../../env/adapter/inversify/modules/FulfillmentGrpcEnvContainerModule.js';
import { FulfillmentSetGrpcContainerModule } from '../../fulfillmentSets/adapter/inversify/modules/FulfillmentSetGrpcContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { ServiceZoneGrpcContainerModule } from '../../serviceZones/adapter/inversify/modules/ServiceZoneGrpcContainerModule.js';

const METRICS_SERVICE_NAME: string = 'fulfillment-grpc';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_FULFILLMENT_DATABASE_URL',
  'PIMIENTO_FULFILLMENT_GRPC_HOST',
  'PIMIENTO_FULFILLMENT_GRPC_PORT',
  'PIMIENTO_FULFILLMENT_STORE_GRPC_ADDRESS',
  'PIMIENTO_METRICS_HOST',
  'PIMIENTO_METRICS_PORT',
];

export async function buildFulfillmentGrpcContainer(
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
    new FulfillmentGrpcEnvContainerModule(),
    new FulfillmentPrismaContainerModule(),
    new UuidContainerModule(),
    new StoreDirectoryContainerModule(),
    new StoreEntityRefContainerModule(),
    new FulfillmentSetContainerModule(),
    new ServiceZoneContainerModule(),
    new MetricsEnvContainerModule(),
    new MetricsPrometheusContainerModule({
      serviceName: METRICS_SERVICE_NAME,
    }),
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
    new FulfillmentSetGrpcContainerModule(),
    new ServiceZoneGrpcContainerModule(),
  );

  return container;
}
