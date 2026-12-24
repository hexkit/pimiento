import 'reflect-metadata';

import {
  ConfigContainerModule,
  firstPresent,
  processEnv,
} from '@inversifyjs/config';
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
  EnvContainerModule as MetricsEnvContainerModule,
  MetricsPrometheusContainerModule,
} from '@pimiento/backend-metrics';
import {
  CurrencyContainerModule,
  EnvContainerModule,
  PricePrismaContainerModule,
  PriceRegionContainerModule,
  PriceSetContainerModule,
  StoreDirectoryContainerModule,
  StoreEntityRefContainerModule,
  UuidContainerModule,
} from '@pimiento/backend-price-application';
import { Container } from 'inversify';

import { CurrencyGrpcContainerModule } from '../../currencies/adapter/inversify/modules/CurrencyGrpcContainerModule.js';
import { PriceGrpcEnvContainerModule } from '../../env/adapter/inversify/modules/PriceGrpcEnvContainerModule.js';
import { ErrorGrpcContainerModule } from '../../errors/adapter/inversify/modules/ErrorGrpcContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { PriceRegionGrpcContainerModule } from '../../priceRegions/adapter/inversify/modules/PriceRegionGrpcContainerModule.js';
import { PriceSetGrpcContainerModule } from '../../priceSets/adapter/inversify/modules/PriceSetGrpcContainerModule.js';

const METRICS_SERVICE_NAME: string = 'price-grpc';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_METRICS_HOST',
  'PIMIENTO_METRICS_PORT',
  'PIMIENTO_PRICE_DATABASE_URL',
  'PIMIENTO_PRICE_GRPC_HOST',
  'PIMIENTO_PRICE_GRPC_PORT',
  'PIMIENTO_PRICE_STORE_GRPC_ADDRESS',
];

export async function buildPriceGrpcContainer(
  logger: Logger,
): Promise<Container> {
  const container: Container = new Container();

  container.bind(loggerServiceIdentifier).toConstantValue(logger);

  await container.loadAsync(
    ConfigContainerModule.fromOptions({
      source: firstPresent([
        envFile(),
        processEnv({ pick: [...PROCESS_ENVIRONMENT_NAMES] }),
      ]),
    }),
    new EnvContainerModule(),
    new PriceGrpcEnvContainerModule(),
    new PricePrismaContainerModule(),
    new UuidContainerModule(),
    new CurrencyContainerModule(),
    new PriceSetContainerModule(),
    new PriceRegionContainerModule(),
    new StoreDirectoryContainerModule(),
    new StoreEntityRefContainerModule(),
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
    new ErrorGrpcContainerModule(),
    new CurrencyGrpcContainerModule(),
    new PriceSetGrpcContainerModule(),
    new PriceRegionGrpcContainerModule(),
  );

  return container;
}
