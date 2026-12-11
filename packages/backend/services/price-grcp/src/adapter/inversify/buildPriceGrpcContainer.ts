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
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import {
  CurrencyContainerModule,
  EnvContainerModule,
  PricePrismaContainerModule,
} from '@pimiento/backend-price-application';
import { Container } from 'inversify';

import { CurrencyGrpcContainerModule } from '../../currencies/adapter/inversify/modules/CurrencyGrpcContainerModule.js';

export async function buildPriceGrpcContainer(): Promise<Container> {
  const container: Container = new Container();

  await container.loadAsync(
    ConfigContainerModule.fromOptions({
      source: {
        load: async (): Promise<ConfigObject> => {
          const config: ConfigObject = await envFile({
            path: ['.env'],
          }).load();

          if (env['PIMIENTO_PRICE_DATABASE_URL'] !== undefined) {
            config['PIMIENTO_PRICE_DATABASE_URL'] =
              env['PIMIENTO_PRICE_DATABASE_URL'];
          }
          if (env['PIMIENTO_PRICE_GRPC_HOST'] !== undefined) {
            config['PIMIENTO_PRICE_GRPC_HOST'] =
              env['PIMIENTO_PRICE_GRPC_HOST'];
          }
          if (env['PIMIENTO_PRICE_GRPC_PORT'] !== undefined) {
            config['PIMIENTO_PRICE_GRPC_PORT'] =
              env['PIMIENTO_PRICE_GRPC_PORT'];
          }

          return config;
        },
      },
    }),
    new EnvContainerModule(),
    new PricePrismaContainerModule(),
    new CurrencyContainerModule(),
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

  await container.loadAsync(new CurrencyGrpcContainerModule());

  return container;
}
