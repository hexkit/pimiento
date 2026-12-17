import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedStoreGrpcServer,
  startStoreGrpcServer,
} from './server/startStoreGrpcServer.js';

const LOGGER_CONTEXT: string = 'store-grpc';

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger(LOGGER_CONTEXT);
  const started: StartedStoreGrpcServer = await startStoreGrpcServer(logger);

  logger.info(
    `gRPC server is listening on ${started.host}:${started.port.toString()}`,
  );
  logger.info(
    `Metrics are served on ${started.metricsHost}:${started.metricsPort.toString()}`,
  );
}

await main();
