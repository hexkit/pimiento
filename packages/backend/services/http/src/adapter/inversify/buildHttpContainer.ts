import 'reflect-metadata';

import {
  ConfigContainerModule,
  firstPresent,
  processEnv,
} from '@inversifyjs/config';
import { envFile } from '@inversifyjs/config-dotenv';
import { type Logger } from '@inversifyjs/logger';
import {
  EnvContainerModule as MetricsEnvContainerModule,
  MetricsPrometheusContainerModule,
} from '@pimiento/backend-metrics';
import { Container } from 'inversify';

import { CartHttpContainerModule } from '../../carts/adapter/inversify/modules/CartHttpContainerModule.js';
import { HttpEnvContainerModule } from '../../env/adapter/inversify/modules/HttpEnvContainerModule.js';
import { FulfillmentHttpContainerModule } from '../../fulfillment/adapter/inversify/modules/FulfillmentHttpContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { PriceHttpContainerModule } from '../../prices/adapter/inversify/modules/PriceHttpContainerModule.js';
import { ProblemHttpContainerModule } from '../../problems/adapter/inversify/modules/ProblemHttpContainerModule.js';
import { ProductHttpContainerModule } from '../../products/adapter/inversify/modules/ProductHttpContainerModule.js';
import { StoreHttpContainerModule } from '../../stores/adapter/inversify/modules/StoreHttpContainerModule.js';
import { TaxHttpContainerModule } from '../../taxes/adapter/inversify/modules/TaxHttpContainerModule.js';
import { AuthGrpcClientContainerModule } from '../../users/adapter/inversify/modules/AuthGrpcClientContainerModule.js';
import { UserHttpContainerModule } from '../../users/adapter/inversify/modules/UserHttpContainerModule.js';

const METRICS_SERVICE_NAME: string = 'http';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_HTTP_ALLOWED_ORIGINS',
  'PIMIENTO_HTTP_AUTH_GRPC_ADDRESS',
  'PIMIENTO_HTTP_CART_GRPC_ADDRESS',
  'PIMIENTO_HTTP_FORWARDING_SECRETS',
  'PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS',
  'PIMIENTO_HTTP_HOST',
  'PIMIENTO_HTTP_PORT',
  'PIMIENTO_HTTP_PRICE_GRPC_ADDRESS',
  'PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS',
  'PIMIENTO_HTTP_STORE_GRPC_ADDRESS',
  'PIMIENTO_HTTP_TAX_GRPC_ADDRESS',
  'PIMIENTO_HTTP_TRUST_PROXY_HOPS',
  'PIMIENTO_METRICS_HOST',
  'PIMIENTO_METRICS_PORT',
];

export async function buildHttpContainer(logger: Logger): Promise<Container> {
  const container: Container = new Container();

  container.bind(loggerServiceIdentifier).toConstantValue(logger);

  await container.loadAsync(
    ConfigContainerModule.fromOptions({
      source: firstPresent([
        envFile(),
        processEnv({ pick: [...PROCESS_ENVIRONMENT_NAMES] }),
      ]),
    }),
    new HttpEnvContainerModule(),
    new AuthGrpcClientContainerModule(),
    new CartHttpContainerModule(),
    new FulfillmentHttpContainerModule(),
    new PriceHttpContainerModule(),
    new ProblemHttpContainerModule(),
    new ProductHttpContainerModule(),
    new StoreHttpContainerModule(),
    new TaxHttpContainerModule(),
    new UserHttpContainerModule(),
    new MetricsEnvContainerModule(),
    new MetricsPrometheusContainerModule({
      serviceName: METRICS_SERVICE_NAME,
    }),
  );

  return container;
}
