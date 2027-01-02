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
  CartContainerModule,
  CartPrismaContainerModule,
  CartShippingOptionContainerModule,
  EnvContainerModule,
  FulfillmentDirectoryContainerModule,
  PriceDirectoryContainerModule,
  ProductCatalogContainerModule,
  StoreDirectoryContainerModule,
  StoreEntityRefContainerModule,
  TaxCalculationContainerModule,
  UserDirectoryContainerModule,
  UserEntityRefContainerModule,
  UuidContainerModule,
} from '@pimiento/backend-cart-application';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import {
  EnvContainerModule as MetricsEnvContainerModule,
  MetricsPrometheusContainerModule,
} from '@pimiento/backend-metrics';
import { Container } from 'inversify';

import { CartGrpcContainerModule } from '../../carts/adapter/inversify/modules/CartGrpcContainerModule.js';
import { CartShippingOptionGrpcContainerModule } from '../../cartShippingOptions/adapter/inversify/modules/CartShippingOptionGrpcContainerModule.js';
import { CartGrpcEnvContainerModule } from '../../env/adapter/inversify/modules/CartGrpcEnvContainerModule.js';
import { ErrorGrpcContainerModule } from '../../errors/adapter/inversify/modules/ErrorGrpcContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';

const METRICS_SERVICE_NAME: string = 'cart-grpc';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_CART_AUTH_GRPC_ADDRESS',
  'PIMIENTO_CART_DATABASE_URL',
  'PIMIENTO_CART_FULFILLMENT_GRPC_ADDRESS',
  'PIMIENTO_CART_GRPC_HOST',
  'PIMIENTO_CART_GRPC_PORT',
  'PIMIENTO_CART_PRICE_GRPC_ADDRESS',
  'PIMIENTO_CART_PRODUCT_GRPC_ADDRESS',
  'PIMIENTO_CART_STORE_GRPC_ADDRESS',
  'PIMIENTO_CART_TAX_GRPC_ADDRESS',
  'PIMIENTO_METRICS_HOST',
  'PIMIENTO_METRICS_PORT',
];

export async function buildCartGrpcContainer(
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
    new CartGrpcEnvContainerModule(),
    new CartPrismaContainerModule(),
    new UuidContainerModule(),
    new CartContainerModule(),
    new CartShippingOptionContainerModule(),
    new FulfillmentDirectoryContainerModule(),
    new PriceDirectoryContainerModule(),
    new ProductCatalogContainerModule(),
    new StoreDirectoryContainerModule(),
    new StoreEntityRefContainerModule(),
    new TaxCalculationContainerModule(logger),
    new UserDirectoryContainerModule(),
    new UserEntityRefContainerModule(),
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
    new CartGrpcContainerModule(),
    new CartShippingOptionGrpcContainerModule(),
  );

  return container;
}
