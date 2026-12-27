import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { EnvironmentService } from '@pimiento/backend-tax-application';
import { type Container } from 'inversify';

import { buildTaxAmqpContainer } from '../adapter/inversify/buildTaxAmqpContainer.js';

export interface StartedTaxAmqpListener {
  metricsHost: string;
  metricsPort: number;
  stop: () => Promise<void>;
}

export async function startTaxAmqpListener(
  logger: Logger,
): Promise<StartedTaxAmqpListener> {
  const container: Container = await buildTaxAmqpContainer(logger);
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
