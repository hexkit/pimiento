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
  IndexedProductContainerModule,
  IndexedProductPersistenceContainerModule,
  PriceDirectoryContainerModule,
  PriceSetContainerModule,
  ProductCategoryContainerModule,
  ProductContainerModule,
  ProductOptionContainerModule,
  ProductPrismaContainerModule,
  ProductRemovalContainerModule,
  ProductTagContainerModule,
  ProductTypeContainerModule,
  ProductVariantContainerModule,
  PublishedProductContainerModule,
  ShippingProfileDirectoryContainerModule,
  ShippingProfileEntityRefContainerModule,
  StoreDirectoryContainerModule,
  StoreEntityRefContainerModule,
  TaxClassDirectoryContainerModule,
  TaxClassEntityRefContainerModule,
  UuidContainerModule,
} from '@pimiento/backend-product-application';
import { productsEventsSerializers } from '@pimiento/backend-product-events';
import { Container } from 'inversify';

import { ProductGrpcEnvContainerModule } from '../../env/adapter/inversify/modules/ProductGrpcEnvContainerModule.js';
import { ErrorGrpcContainerModule } from '../../errors/adapter/inversify/modules/ErrorGrpcContainerModule.js';
import { IndexedProductGrpcContainerModule } from '../../indexedProducts/adapter/inversify/modules/IndexedProductGrpcContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { ProductCategoryGrpcContainerModule } from '../../productCategories/adapter/inversify/modules/ProductCategoryGrpcContainerModule.js';
import { ProductOptionGrpcContainerModule } from '../../productOptions/adapter/inversify/modules/ProductOptionGrpcContainerModule.js';
import { ProductGrpcContainerModule } from '../../products/adapter/inversify/modules/ProductGrpcContainerModule.js';
import { ProductTagGrpcContainerModule } from '../../productTags/adapter/inversify/modules/ProductTagGrpcContainerModule.js';
import { ProductTypeGrpcContainerModule } from '../../productTypes/adapter/inversify/modules/ProductTypeGrpcContainerModule.js';
import { ProductVariantGrpcContainerModule } from '../../productVariants/adapter/inversify/modules/ProductVariantGrpcContainerModule.js';
import { PublishedProductGrpcContainerModule } from '../../publishedProducts/adapter/inversify/modules/PublishedProductGrpcContainerModule.js';

const METRICS_SERVICE_NAME: string = 'product-grpc';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_AMQP_URL',
  'PIMIENTO_METRICS_HOST',
  'PIMIENTO_METRICS_PORT',
  'PIMIENTO_PRODUCT_DATABASE_URL',
  'PIMIENTO_PRODUCT_ELASTICSEARCH_URL',
  'PIMIENTO_PRODUCT_FULFILLMENT_GRPC_ADDRESS',
  'PIMIENTO_PRODUCT_GRPC_HOST',
  'PIMIENTO_PRODUCT_GRPC_PORT',
  'PIMIENTO_PRODUCT_PRICE_GRPC_ADDRESS',
  'PIMIENTO_PRODUCT_STORE_GRPC_ADDRESS',
  'PIMIENTO_PRODUCT_TAX_GRPC_ADDRESS',
];

export async function buildProductGrpcContainer(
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
    new ProductGrpcEnvContainerModule(),
    new ProductPrismaContainerModule(),
    new UuidContainerModule(),
    new PriceSetContainerModule(),
    new PriceDirectoryContainerModule(),
    new StoreDirectoryContainerModule(),
    new StoreEntityRefContainerModule(),
    new ShippingProfileDirectoryContainerModule(),
    new ShippingProfileEntityRefContainerModule(),
    new TaxClassDirectoryContainerModule(),
    new TaxClassEntityRefContainerModule(),
    new ProductRemovalContainerModule(),
    new ProductContainerModule(),
    new ProductVariantContainerModule(),
    new ProductOptionContainerModule(),
    new ProductCategoryContainerModule(),
    new ProductTagContainerModule(),
    new ProductTypeContainerModule(),
    new IndexedProductContainerModule(),
    new IndexedProductPersistenceContainerModule(),
    new PublishedProductContainerModule(),
    new MetricsEnvContainerModule(),
    new MetricsPrometheusContainerModule({
      serviceName: METRICS_SERVICE_NAME,
    }),
    new AmqpEnvContainerModule(),
    new AmqpContainerModule(logger, {
      serializers: productsEventsSerializers,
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
    new ErrorGrpcContainerModule(),
    new IndexedProductGrpcContainerModule(),
    new ProductCategoryGrpcContainerModule(),
    new ProductOptionGrpcContainerModule(),
    new ProductGrpcContainerModule(),
    new ProductTagGrpcContainerModule(),
    new ProductTypeGrpcContainerModule(),
    new ProductVariantGrpcContainerModule(),
    new PublishedProductGrpcContainerModule(),
  );

  return container;
}
