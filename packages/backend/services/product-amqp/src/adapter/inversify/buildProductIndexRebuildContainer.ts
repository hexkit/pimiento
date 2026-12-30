import 'reflect-metadata';

import {
  ConfigContainerModule,
  firstPresent,
  processEnv,
} from '@inversifyjs/config';
import { envFile } from '@inversifyjs/config-dotenv';
import { CqrsProvider } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  eventBusIdentifier,
} from '@pimiento/backend-common';
import {
  EnvContainerModule,
  IndexedProductPersistenceContainerModule,
  IndexedProductSynchronizationContainerModule,
  PriceDirectoryContainerModule,
  PriceSetContainerModule,
  ProductPrismaContainerModule,
  ProductRemovalContainerModule,
} from '@pimiento/backend-product-application';
import { Container } from 'inversify';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_PRODUCT_DATABASE_URL',
  'PIMIENTO_PRODUCT_ELASTICSEARCH_URL',
  'PIMIENTO_PRODUCT_PRICE_GRPC_ADDRESS',
];

export async function buildProductIndexRebuildContainer(): Promise<Container> {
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
    new PriceDirectoryContainerModule(),
    new PriceSetContainerModule(),
    new ProductRemovalContainerModule(),
    new IndexedProductPersistenceContainerModule(),
    new IndexedProductSynchronizationContainerModule(),
  );

  const provider: CqrsProvider = new CqrsProvider([], { logger: false });

  await provider.provide(container);

  container
    .bind(commandBusIdentifier)
    .toConstantValue(provider.getCommandBus());
  container.bind(eventBusIdentifier).toConstantValue(provider.getEventBus());

  return container;
}
