import { type Server, ServerCredentials } from '@grpc/grpc-js';
import { InversifyGrpcJsAdapter } from '@inversifyjs/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import {
  type Environment,
  EnvironmentService,
} from '@pimiento/backend-fulfillment-application';
import { type Container } from 'inversify';

import { buildFulfillmentGrpcContainer } from '../adapter/inversify/buildFulfillmentGrpcContainer.js';

export interface StartedFulfillmentGrpcServer {
  host: string;
  port: number;
  server: Server;
}

export async function startFulfillmentGrpcServer(
  logger?: Logger,
): Promise<StartedFulfillmentGrpcServer> {
  const container: Container = await buildFulfillmentGrpcContainer();
  const environment: Environment = container.get(EnvironmentService).get();
  const adapter: InversifyGrpcJsAdapter = new InversifyGrpcJsAdapter(
    container,
    {
      logger: logger ?? false,
    },
  );
  const server: Server = await adapter.build();
  const port: number = await bindGrpcServer(
    server,
    `${environment.grpcHost}:${environment.grpcPort}`,
  );

  return {
    host: environment.grpcHost,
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
