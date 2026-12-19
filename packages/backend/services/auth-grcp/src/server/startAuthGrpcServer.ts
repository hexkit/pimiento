import { type Server, ServerCredentials } from '@grpc/grpc-js';
import { InversifyGrpcJsAdapter } from '@inversifyjs/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import {
  type Environment,
  EnvironmentService,
  SelfServiceAttemptAction,
  selfServiceAttemptLimitVariableNames,
} from '@pimiento/backend-auth-application';
import { buildServerCallDurationInterceptor } from '@pimiento/backend-grpc';
import { EnvironmentService as MailEnvironmentService } from '@pimiento/backend-mail';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  meterProviderIdentifier,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { type Container } from 'inversify';

import { buildAuthGrpcContainer } from '../adapter/inversify/buildAuthGrpcContainer.js';

export interface StartedAuthGrpcServer {
  host: string;
  metricsHost: string;
  metricsPort: number;
  port: number;
  server: Server;
  stop: () => Promise<void>;
}

export async function startAuthGrpcServer(
  logger: Logger,
): Promise<StartedAuthGrpcServer> {
  const container: Container = await buildAuthGrpcContainer(logger);
  const environment: Environment = container.get(EnvironmentService).get();
  const metricsEnvironment: MetricsEnvironment = container
    .get(MetricsEnvironmentService)
    .get();
  container.get(MailEnvironmentService).get();
  container.get(AmqpEnvironmentService).get();

  warnAboutUnlimitedSelfServiceAttempts(logger, environment);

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

function warnAboutUnlimitedSelfServiceAttempts(
  logger: Logger,
  environment: Environment,
): void {
  for (const action of Object.values(SelfServiceAttemptAction)) {
    if (environment.selfServiceAttemptLimits[action] === undefined) {
      logger.warn(
        `${selfServiceAttemptLimitVariableNames[action]} is not set: ${action} attempts are not limited`,
      );
    }
  }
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
