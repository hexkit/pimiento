import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedCartGrpcServer,
  startCartGrpcServer,
} from './server/startCartGrpcServer.js';

const LOGGER_CONTEXT: string = 'cart-grpc';

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger(LOGGER_CONTEXT);
  const started: StartedCartGrpcServer = await startCartGrpcServer(logger);

  logger.info(
    `gRPC server is listening on ${started.host}:${started.port.toString()}`,
  );
  logger.info(
    `Metrics are served on ${started.metricsHost}:${started.metricsPort.toString()}`,
  );
}

await main();
