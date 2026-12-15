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
  StoreContainerModule,
  StorePrismaContainerModule,
} from '@pimiento/backend-store-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { StoreGrpcContainerModule } from '../../stores/adapter/inversify/modules/StoreGrpcContainerModule.js';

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

          if (env['PIMIENTO_STORE_DATABASE_URL'] !== undefined) {
            config['PIMIENTO_STORE_DATABASE_URL'] =
              env['PIMIENTO_STORE_DATABASE_URL'];
          }
          if (env['PIMIENTO_STORE_GRPC_HOST'] !== undefined) {
            config['PIMIENTO_STORE_GRPC_HOST'] =
              env['PIMIENTO_STORE_GRPC_HOST'];
          }
          if (env['PIMIENTO_STORE_GRPC_PORT'] !== undefined) {
            config['PIMIENTO_STORE_GRPC_PORT'] =
              env['PIMIENTO_STORE_GRPC_PORT'];
          }

          return config;
        },
      },
    }),
    new EnvContainerModule(),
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

  await container.loadAsync(new StoreGrpcContainerModule());

  return container;
}
