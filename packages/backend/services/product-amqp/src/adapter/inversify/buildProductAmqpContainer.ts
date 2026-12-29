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
  ProductPrismaContainerModule,
  PriceSetContainerModule,
  ProductRemovalContainerModule,
  ShippingProfileEntityRefContainerModule,
  StoreEntityRefContainerModule,
  TaxClassEntityRefContainerModule,
} from '@pimiento/backend-product-application';
import { Container } from 'inversify';

import { ShippingProfileAmqpContainerModule } from '../../shippingProfiles/adapter/inversify/modules/ShippingProfileAmqpContainerModule.js';
import { StoreAmqpContainerModule } from '../../stores/adapter/inversify/modules/StoreAmqpContainerModule.js';
import { TaxClassAmqpContainerModule } from '../../taxClasses/adapter/inversify/modules/TaxClassAmqpContainerModule.js';

const METRICS_SERVICE_NAME: string = 'product-amqp';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_AMQP_URL',
  'PIMIENTO_METRICS_HOST',
  'PIMIENTO_METRICS_PORT',
  'PIMIENTO_PRODUCT_DATABASE_URL',
  'PIMIENTO_PRODUCT_PRICE_GRPC_ADDRESS',
];

export async function buildProductAmqpContainer(
  logger: Logger,
): Promise<Container> {
  const container: Container = new Container();

  await container.loadAsync(
    ConfigContainerModule.fromOptions({
      source: firstPresent([
        envFile(),
        processEnv({ pick: [...PROCESS_ENVIRONMENT_NAMES] }),
      ]),
    }),
    new EnvContainerModule(),
    new ProductPrismaContainerModule(),
    new PriceSetContainerModule(),
    new ProductRemovalContainerModule(),
    new StoreEntityRefContainerModule(),
    new ShippingProfileEntityRefContainerModule(),
    new TaxClassEntityRefContainerModule(),
    new MetricsEnvContainerModule(),
    new MetricsPrometheusContainerModule({
      serviceName: METRICS_SERVICE_NAME,
    }),
    new AmqpEnvContainerModule(),
    new AmqpContainerModule(logger, {
      handlerErrorOutcome: 'release',
      listenersEnabled: true,
    }),
    new ShippingProfileAmqpContainerModule(),
    new StoreAmqpContainerModule(),
    new TaxClassAmqpContainerModule(),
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

  return container;
}
