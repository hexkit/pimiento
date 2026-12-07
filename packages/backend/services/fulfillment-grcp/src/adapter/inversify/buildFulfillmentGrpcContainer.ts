import 'reflect-metadata';

import { ConfigContainerModule, processEnv } from '@inversifyjs/config';
import {
  type CommandBus,
  CqrsProvider,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  EnvContainerModule,
  FulfillmentPrismaContainerModule,
  queryBusIdentifier,
  ServiceZoneContainerModule,
} from '@pimiento/backend-fulfillment-application';
import { Container } from 'inversify';

import { ServiceZoneGrpcContainerModule } from '../../serviceZones/adapter/inversify/modules/ServiceZoneGrpcContainerModule.js';

export async function buildFulfillmentGrpcContainer(): Promise<Container> {
  const container: Container = new Container();

  await container.loadAsync(
    ConfigContainerModule.fromOptions({
      source: processEnv({
        pick: [
          'PIMIENTO_FULFULLMENT_DATABASE_URL',
          'PIMIENTO_FULFULLMENT_GRPC_HOST',
          'PIMIENTO_FULFULLMENT_GRPC_PORT',
        ],
      }),
    }),
    new EnvContainerModule(),
    new FulfillmentPrismaContainerModule(),
    new ServiceZoneContainerModule(),
  );

  const provider: CqrsProvider = new CqrsProvider([], {
    logger: false,
  });

  await provider.provide(container);

  const commandBus: CommandBus = provider.getCommandBus();
  const queryBus: QueryBus = provider.getQueryBus();

  container.bind(commandBusIdentifier).toConstantValue(commandBus);
  container.bind(queryBusIdentifier).toConstantValue(queryBus);

  await container.loadAsync(new ServiceZoneGrpcContainerModule());

  return container;
}
