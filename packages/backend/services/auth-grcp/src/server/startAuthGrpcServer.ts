import { type Server, ServerCredentials } from '@grpc/grpc-js';
import { InversifyGrpcJsAdapter } from '@inversifyjs/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import {
  type Environment,
  EnvironmentService,
} from '@pimiento/backend-auth-application';
import { EnvironmentService as MailEnvironmentService } from '@pimiento/backend-mail-application';
import { type Container } from 'inversify';

import { buildAuthGrpcContainer } from '../adapter/inversify/buildAuthGrpcContainer.js';

export interface StartedAuthGrpcServer {
  host: string;
  port: number;
  server: Server;
}

export async function startAuthGrpcServer(
  logger?: Logger,
): Promise<StartedAuthGrpcServer> {
  const container: Container = await buildAuthGrpcContainer();
  const environment: Environment = container.get(EnvironmentService).get();
  container.get(MailEnvironmentService).get();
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
