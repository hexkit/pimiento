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
  PriceSetContainerModule,
  ShippingOptionRemovalContainerModule,
  ShippingProfileRemovalContainerModule,
  StoreEntityRefContainerModule,
} from '@pimiento/backend-fulfillment-application';
import { shippingProfilesEventsSerializers } from '@pimiento/backend-fulfillment-events';
import {
  EnvContainerModule as MetricsEnvContainerModule,
  MetricsPrometheusContainerModule,
} from '@pimiento/backend-metrics';
import { Container } from 'inversify';

import { StoreAmqpContainerModule } from '../../stores/adapter/inversify/modules/StoreAmqpContainerModule.js';

const METRICS_SERVICE_NAME: string = 'fulfillment-amqp';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_AMQP_URL',
  'PIMIENTO_FULFILLMENT_DATABASE_URL',
  'PIMIENTO_FULFILLMENT_PRICE_GRPC_ADDRESS',
  'PIMIENTO_METRICS_HOST',
  'PIMIENTO_METRICS_PORT',
];

export async function buildFulfillmentAmqpContainer(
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
    new FulfillmentPrismaContainerModule(),
    new PriceSetContainerModule(),
    new ShippingOptionRemovalContainerModule(),
    new ShippingProfileRemovalContainerModule(),
    new StoreEntityRefContainerModule(),
    new MetricsEnvContainerModule(),
    new MetricsPrometheusContainerModule({
      serviceName: METRICS_SERVICE_NAME,
    }),
    new AmqpEnvContainerModule(),
    new AmqpContainerModule(logger, {
      handlerErrorOutcome: 'release',
      listenersEnabled: true,
      serializers: shippingProfilesEventsSerializers,
    }),
    new StoreAmqpContainerModule(),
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
