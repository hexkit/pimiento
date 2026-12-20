import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { EnvironmentService } from '@pimiento/backend-store-application';
import { type Container } from 'inversify';

import { buildStoreAmqpContainer } from '../adapter/inversify/buildStoreAmqpContainer.js';

export interface StartedStoreAmqpListener {
  metricsHost: string;
  metricsPort: number;
  stop: () => Promise<void>;
}

export async function startStoreAmqpListener(
  logger: Logger,
): Promise<StartedStoreAmqpListener> {
  const container: Container = await buildStoreAmqpContainer(logger);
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
