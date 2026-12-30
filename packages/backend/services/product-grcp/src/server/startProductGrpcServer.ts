import { type Server, ServerCredentials } from '@grpc/grpc-js';
import { InversifyGrpcJsAdapter } from '@inversifyjs/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import { buildServerCallDurationInterceptor } from '@pimiento/backend-grpc';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  meterProviderIdentifier,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { ProductIndexEnvironmentService } from '@pimiento/backend-product-application';
import { type Container } from 'inversify';

import { buildProductGrpcContainer } from '../adapter/inversify/buildProductGrpcContainer.js';
import { type ProductGrpcEnvironment } from '../env/application/models/ProductGrpcEnvironment.js';
import { ProductGrpcEnvironmentService } from '../env/application/services/ProductGrpcEnvironmentService.js';

export interface StartedProductGrpcServer {
  host: string;
  metricsHost: string;
  metricsPort: number;
  port: number;
  server: Server;
  stop: () => Promise<void>;
}

export async function startProductGrpcServer(
  logger: Logger,
): Promise<StartedProductGrpcServer> {
  const container: Container = await buildProductGrpcContainer(logger);
  const environment: ProductGrpcEnvironment = container
    .get(ProductGrpcEnvironmentService)
    .get();
  const metricsEnvironment: MetricsEnvironment = container
    .get(MetricsEnvironmentService)
    .get();
  container.get(AmqpEnvironmentService).get();
  container.get(ProductIndexEnvironmentService).get();

  const adapter: InversifyGrpcJsAdapter = new InversifyGrpcJsAdapter(
    container,
    {
      logger,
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
    stop: async (): Promise<void> => {
      await shutDownGrpcServer(server);
      await container.unbindAllAsync();
    },
  };
}

async function shutDownGrpcServer(server: Server): Promise<void> {
  return new Promise<void>(
    (resolve: () => void, reject: (error: Error) => void): void => {
      server.tryShutdown((error?: Error): void => {
        if (error !== undefined) {
          reject(error);

          return;
        }

        resolve();
      });
    },
  );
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
