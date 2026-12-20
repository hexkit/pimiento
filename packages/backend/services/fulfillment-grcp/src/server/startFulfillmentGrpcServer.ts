import { type Server, ServerCredentials } from '@grpc/grpc-js';
import { InversifyGrpcJsAdapter } from '@inversifyjs/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import { buildServerCallDurationInterceptor } from '@pimiento/backend-grpc';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  meterProviderIdentifier,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { type Container } from 'inversify';

import { buildFulfillmentGrpcContainer } from '../adapter/inversify/buildFulfillmentGrpcContainer.js';
import { type FulfillmentGrpcEnvironment } from '../env/application/models/FulfillmentGrpcEnvironment.js';
import { FulfillmentGrpcEnvironmentService } from '../env/application/services/FulfillmentGrpcEnvironmentService.js';

export interface StartedFulfillmentGrpcServer {
  host: string;
  metricsHost: string;
  metricsPort: number;
  port: number;
  server: Server;
}

export async function startFulfillmentGrpcServer(
  logger?: Logger,
): Promise<StartedFulfillmentGrpcServer> {
  const container: Container = await buildFulfillmentGrpcContainer();
  const environment: FulfillmentGrpcEnvironment = container
    .get(FulfillmentGrpcEnvironmentService)
    .get();
  const metricsEnvironment: MetricsEnvironment = container
    .get(MetricsEnvironmentService)
    .get();
  const adapter: InversifyGrpcJsAdapter = new InversifyGrpcJsAdapter(
    container,
    {
      logger: logger ?? false,
      serverOptions: {
        interceptors: [
          buildServerCallDurationInterceptor(
            container.get(meterProviderIdentifier),
          ),
        ],
      },
    },
  );
  const server: Server = await adapter.build();

  await container.get(PrometheusExporter).startServer();

  const port: number = await bindGrpcServer(
    server,
    `${environment.grpcHost}:${environment.grpcPort}`,
  );

  return {
    host: environment.grpcHost,
    metricsHost: metricsEnvironment.host,
    metricsPort: metricsEnvironment.port,
    port,
    server,
  };
}

async function bindGrpcServer(
  server: Server,
  address: string,
): Promise<number> {
  return new Promise<number>(
    (
      resolve: (boundPort: number) => void,
      reject: (error: Error) => void,
    ): void => {
      server.bindAsync(
        address,
        ServerCredentials.createInsecure(),
        (error: Error | null, boundPort: number): void => {
          if (error !== null) {
            reject(error);

            return;
          }

          resolve(boundPort);
        },
      );
    },
  );
}
