import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedProductGrpcServer,
  startProductGrpcServer,
} from './server/startProductGrpcServer.js';

const LOGGER_CONTEXT: string = 'product-grpc';

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger(LOGGER_CONTEXT);
  const started: StartedProductGrpcServer =
    await startProductGrpcServer(logger);

  logger.info(
    `gRPC server is listening on ${started.host}:${started.port.toString()}`,
  );
  logger.info(
    `Metrics are served on ${started.metricsHost}:${started.metricsPort.toString()}`,
  );
}

await main();
