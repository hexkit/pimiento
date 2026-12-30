import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import {
  EnvironmentService,
  PriceSetEnvironmentService,
  ProductIndexEnvironmentService,
} from '@pimiento/backend-product-application';
import { type Container } from 'inversify';

import { buildProductAmqpContainer } from '../adapter/inversify/buildProductAmqpContainer.js';

export interface StartedProductAmqpListener {
  metricsHost: string;
  metricsPort: number;
  stop: () => Promise<void>;
}

export async function startProductAmqpListener(
  logger: Logger,
): Promise<StartedProductAmqpListener> {
  const container: Container = await buildProductAmqpContainer(logger);
  container.get(EnvironmentService).get();
  container.get(PriceSetEnvironmentService).get();
  container.get(ProductIndexEnvironmentService).get();
  container.get(AmqpEnvironmentService).get();
  const metricsEnvironment: MetricsEnvironment = container
    .get(MetricsEnvironmentService)
    .get();

  await container.get(PrometheusExporter).startServer();

  return {
    metricsHost: metricsEnvironment.host,
    metricsPort: metricsEnvironment.port,
    stop: async (): Promise<void> => {
      await container.unbindAllAsync();
    },
  };
}
