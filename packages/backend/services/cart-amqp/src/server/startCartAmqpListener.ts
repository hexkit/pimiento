import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import { EnvironmentService } from '@pimiento/backend-cart-application';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { type Container } from 'inversify';

import { buildCartAmqpContainer } from '../adapter/inversify/buildCartAmqpContainer.js';

export interface StartedCartAmqpListener {
  metricsHost: string;
  metricsPort: number;
  stop: () => Promise<void>;
}

export async function startCartAmqpListener(
  logger: Logger,
): Promise<StartedCartAmqpListener> {
  const container: Container = await buildCartAmqpContainer(logger);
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
