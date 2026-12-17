import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedPriceGrpcServer,
  startPriceGrpcServer,
} from './server/startPriceGrpcServer.js';

const LOGGER_CONTEXT: string = 'price-grpc';

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger(LOGGER_CONTEXT);
  const started: StartedPriceGrpcServer = await startPriceGrpcServer(logger);

  logger.info(
    `gRPC server is listening on ${started.host}:${started.port.toString()}`,
  );
  logger.info(
    `Metrics are served on ${started.metricsHost}:${started.metricsPort.toString()}`,
  );
}

await main();
