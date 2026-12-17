import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedAuthGrpcServer,
  startAuthGrpcServer,
} from './server/startAuthGrpcServer.js';

const LOGGER_CONTEXT: string = 'auth-grpc';

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger(LOGGER_CONTEXT);
  const started: StartedAuthGrpcServer = await startAuthGrpcServer(logger);

  logger.info(
    `gRPC server is listening on ${started.host}:${started.port.toString()}`,
  );
  logger.info(
    `Metrics are served on ${started.metricsHost}:${started.metricsPort.toString()}`,
  );
}

await main();
