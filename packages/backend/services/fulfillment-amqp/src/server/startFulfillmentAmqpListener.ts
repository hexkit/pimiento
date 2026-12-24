import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import {
  EnvironmentService,
  PriceSetEnvironmentService,
} from '@pimiento/backend-fulfillment-application';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { type Container } from 'inversify';

import { buildFulfillmentAmqpContainer } from '../adapter/inversify/buildFulfillmentAmqpContainer.js';

export interface StartedFulfillmentAmqpListener {
  metricsHost: string;
  metricsPort: number;
  stop: () => Promise<void>;
}

export async function startFulfillmentAmqpListener(
  logger: Logger,
): Promise<StartedFulfillmentAmqpListener> {
  const container: Container = await buildFulfillmentAmqpContainer(logger);
  container.get(EnvironmentService).get();
  container.get(PriceSetEnvironmentService).get();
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
