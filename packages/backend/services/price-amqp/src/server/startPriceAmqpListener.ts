import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { EnvironmentService } from '@pimiento/backend-price-application';
import { type Container } from 'inversify';

import { buildPriceAmqpContainer } from '../adapter/inversify/buildPriceAmqpContainer.js';

export interface StartedPriceAmqpListener {
  metricsHost: string;
  metricsPort: number;
  stop: () => Promise<void>;
}

export async function startPriceAmqpListener(
  logger: Logger,
): Promise<StartedPriceAmqpListener> {
  const container: Container = await buildPriceAmqpContainer(logger);
  container.get(EnvironmentService).get();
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
