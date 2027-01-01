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
  EnvContainerModule,
  FulfillmentPrismaContainerModule,
  FulfillmentSetContainerModule,
  PriceSetContainerModule,
  ServiceZoneContainerModule,
  ShippingOptionContainerModule,
  ShippingOptionRemovalContainerModule,
  ShippingProfileContainerModule,
  ShippingProfileRemovalContainerModule,
  StockLocationContainerModule,
  StoreDirectoryContainerModule,
  StoreEntityRefContainerModule,
  UuidContainerModule,
} from '@pimiento/backend-fulfillment-application';
import { shippingProfilesEventsSerializers } from '@pimiento/backend-fulfillment-events';
import {
  EnvContainerModule as MetricsEnvContainerModule,
  MetricsPrometheusContainerModule,
} from '@pimiento/backend-metrics';
import { Container } from 'inversify';

import { FulfillmentGrpcEnvContainerModule } from '../../env/adapter/inversify/modules/FulfillmentGrpcEnvContainerModule.js';
import { FulfillmentSetGrpcContainerModule } from '../../fulfillmentSets/adapter/inversify/modules/FulfillmentSetGrpcContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { ServiceZoneGrpcContainerModule } from '../../serviceZones/adapter/inversify/modules/ServiceZoneGrpcContainerModule.js';
import { ShippingOptionGrpcContainerModule } from '../../shippingOptions/adapter/inversify/modules/ShippingOptionGrpcContainerModule.js';
import { ShippingProfileGrpcContainerModule } from '../../shippingProfiles/adapter/inversify/modules/ShippingProfileGrpcContainerModule.js';
import { StockLocationGrpcContainerModule } from '../../stockLocations/adapter/inversify/modules/StockLocationGrpcContainerModule.js';

const METRICS_SERVICE_NAME: string = 'fulfillment-grpc';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_AMQP_URL',
  'PIMIENTO_FULFILLMENT_DATABASE_URL',
  'PIMIENTO_FULFILLMENT_GRPC_HOST',
  'PIMIENTO_FULFILLMENT_GRPC_PORT',
  'PIMIENTO_FULFILLMENT_PRICE_GRPC_ADDRESS',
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
      source: firstPresent([
        envFile(),
        processEnv({ pick: [...PROCESS_ENVIRONMENT_NAMES] }),
      ]),
    }),
    new EnvContainerModule(),
    new FulfillmentGrpcEnvContainerModule(),
    new FulfillmentPrismaContainerModule(),
    new UuidContainerModule(),
    new StoreDirectoryContainerModule(),
    new StoreEntityRefContainerModule(),
    new StockLocationContainerModule(),
    new FulfillmentSetContainerModule(),
    new ServiceZoneContainerModule(),
    new ShippingProfileRemovalContainerModule(),
    new ShippingProfileContainerModule(),
    new PriceSetContainerModule(),
    new ShippingOptionRemovalContainerModule(),
    new ShippingOptionContainerModule(),
    new MetricsEnvContainerModule(),
    new MetricsPrometheusContainerModule({
      serviceName: METRICS_SERVICE_NAME,
    }),
    new AmqpEnvContainerModule(),
    new AmqpContainerModule(logger, {
      serializers: shippingProfilesEventsSerializers,
    }),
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
    new FulfillmentSetGrpcContainerModule(),
    new ServiceZoneGrpcContainerModule(),
    new ShippingOptionGrpcContainerModule(),
    new ShippingProfileGrpcContainerModule(),
    new StockLocationGrpcContainerModule(),
  );

  return container;
}
